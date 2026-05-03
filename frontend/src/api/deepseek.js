const KEY = 'sk-e1ca3152cea44b22b5952724a91dbed1'
const BASE = 'https://api.deepseek.com/v1'

async function chat(messages) {
  const r = await fetch(`${BASE}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` },
    body: JSON.stringify({ model: 'deepseek-chat', messages, temperature: 0.7, max_tokens: 4096 }),
  })
  if (!r.ok) { const e = await r.json().catch(()=>({})); throw new Error(e.error?.message || `API error ${r.status}`) }
  return (await r.json()).choices[0].message.content
}

function parseJSON(raw) {
  let s = raw.trim()
  if (s.startsWith('```json')) s = s.slice(7)
  else if (s.startsWith('```')) s = s.slice(3)
  if (s.endsWith('```')) s = s.slice(0, -3)
  return JSON.parse(s.trim())
}

// ── 简历优化 Prompt（严格保守润色）──
const P_RESUME = (jd, cv) => `你是专业求职顾问。请对以下简历进行**适度润色**，使其更好地匹配目标岗位JD。

## 核心原则（务必严格遵守）
1. **禁止编造经历**：不得添加候选人从未做过的实习、项目、职责、职位
2. **禁止虚构数据**：不得编造不存在的人数、金额、百分比、增长率等任何数字
3. **禁止修改实情**：不得更改公司名称、学校名称、专业名称、职位名称、时间区间
4. **仅优化表达**：在原始经历基础上，用更专业、更匹配JD的语言重新表述，使描述更具说服力
5. **贴合描述**：若原经历中的某项工作与JD要求相关但描述较简略，可在原意基础上适度展开，使用更专业、更具体的行业术语
6. **保持结构**：严格维持原简历的章节顺序和层级结构
7. **关键词融合**：自然地融入JD中的关键能力词汇，但不生硬堆砌
8. **量化优先**：如原文已有数字，保留并突出；如无，不硬加

## 输出格式要求
- 使用「## 基本信息」「## 教育背景」「## 实践经历」「## 奖项荣誉」作为章节标题
- 每段经历保留「时间 | 公司 | 岗位」格式
- 经历描述使用「- 」开头的要点列表
- 直接输出优化后的完整简历，不要任何解释说明

## 目标岗位JD
${jd}

## 原始简历
${cv}

## 优化后简历`;

// ── 面试问题 Prompt ──
const P_INTERVIEW = (jd) => `你是资深面试教练。基于以下JD，生成该岗位可能被问到的面试问题。

## 要求
- 生成8-12个问题，分为以下类别：岗位硬技能、业务场景模拟、行为面试（STAR）、行业认知、动机与文化匹配
- 每个问题包含：问题原文、考察意图、建议回答要点

## 输出格式（严格JSON）
{
  "questions": [
    {
      "category": "类别名称",
      "question": "面试官会问的具体问题",
      "intent": "通过这个问题面试官想考察什么",
      "tips": "回答建议和要点"
    }
  ]
}

JD：${jd}`;

// ── JD拆解 Prompt ──
const P_JD = (jd) => `你是岗位分析师。深度拆解以下JD。

输出JSON：
{
  "summary": "2-3句概括这个岗位的核心职责和定位",
  "responsibilities": ["核心职责列表"],
  "hard_skills": ["硬性技能要求"],
  "soft_skills": ["软性素质要求"],
  "keywords": ["简历中应包含的关键词"],
  "industry_note": "行业/公司背景理解要点",
  "culture_hints": ["文化匹配提示"],
  "growth_path": "职业发展路径"
}

JD：${jd}`;

// ── 注意事项 Prompt（已移除着装建议）──
const P_TIPS = (jd) => `你是求职顾问。为面试准备提供全面建议（不含着装建议）。

输出JSON：
{
  "preparation": ["面试前具体准备事项"],
  "during": ["面试中注意事项"],
  "questions_to_ask": ["建议反问面试官的3-5个问题"],
  "pitfalls": ["面试中常见的3-5个雷区"],
  "follow_up": "面试后跟进建议",
  "salary": "谈薪注意事项（校招适用）"
}

JD：${jd}`;

// ── Exports ──
export async function optimizeResume(jd, cv) {
  return { content: await chat([{ role: 'user', content: P_RESUME(jd, cv) }]) }
}
export async function generateQuestions(jd) {
  return parseJSON(await chat([{ role: 'user', content: P_INTERVIEW(jd) }]))
}
export async function analyzeJD(jd) {
  return parseJSON(await chat([{ role: 'user', content: P_JD(jd) }]))
}
export async function generateTips(jd) {
  return parseJSON(await chat([{ role: 'user', content: P_TIPS(jd) }]))
}

const MODULES = [
  { key: 'jd_analysis', fn: analyzeJD, label: '拆解岗位JD', desc: '硬技能·软素质·关键词' },
  { key: 'optimized_resume', fn: null, label: '优化简历', desc: '基于原文保守润色' },
  { key: 'interview_questions', fn: generateQuestions, label: '面试问题', desc: '8-12个高概率面试题' },
  { key: 'tips', fn: generateTips, label: '注意事项', desc: '雷区·反问·跟进·谈薪' },
]

export async function runAll(jd, cv, onProgress) {
  const tasks = MODULES.map(m => ({
    key: m.key,
    fn: m.key === 'optimized_resume' ? () => optimizeResume(jd, cv) : () => m.fn(jd),
  }))
  const results = {}
  await Promise.all(tasks.map(async t => {
    onProgress(t.key, { status: 'loading' })
    try {
      results[t.key] = await t.fn()
      onProgress(t.key, { status: 'done' })
    } catch (e) {
      results[t.key] = { error: e.message }
      onProgress(t.key, { status: 'error', error: e.message })
    }
  }))
  return results
}
