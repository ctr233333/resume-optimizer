const SAMPLE = `岗位名称：大客户销售（校招）— 北森

【岗位职责】
1. 负责公司HR SaaS产品及人才管理解决方案的销售与推广，完成销售目标
2. 开拓和维护中大型企业客户关系，深入了解客户HR业务需求与痛点
3. 独立完成产品功能演示、解决方案讲解、商务谈判及合同签订
4. 协同售前顾问与交付团队，确保项目顺利落地和客户成功
5. 定期进行市场分析与竞品调研，为产品迭代提供一线市场洞察

【任职要求】
1. 本科及以上学历，人力资源/市场营销相关专业优先
2. 具备出色的沟通表达能力与商务谈判能力
3. 有销售/市场推广/客户拓展相关实习经验者优先
4. 自驱力强，结果导向，抗压能力强
5. 对SaaS产品及人力资源数字化有热情`

export default function JdInput({ filename, resumeText, jdText, onChange, onAnalyze }) {
  const lines = resumeText.trim().split('\n').filter(l=>l.trim()).length
  const chars = jdText.trim().length
  const ok = chars >= 20

  return (
    <div className="anim-fadeUp max-w-xl mx-auto pt-4 md:pt-6">
      <div className="text-center mb-7">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold tracking-wide mb-4">Step 02</div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mb-2">输入岗位 JD</h2>
        <p className="text-sm text-slate-500">粘贴目标岗位的职位描述，AI 将据此精准优化简历</p>
      </div>

      {/* Resume info bar */}
      <div className="mb-5 flex items-center gap-3 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-lg anim-scaleIn">
        <svg className="w-5 h-5 text-emerald-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4"/></svg>
        <p className="text-sm font-medium text-emerald-800 truncate flex-1">{filename}</p>
        <span className="text-xs text-emerald-600">{lines}行 · {resumeText.length}字</span>
      </div>

      {/* Sample JD */}
      <div className="mb-4">
        <button onClick={()=>onChange(SAMPLE)} className="inline-flex items-center gap-2 px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-[13px] font-medium transition-colors">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg>
          使用示例 JD（北森·大客户销售·校招）
        </button>
      </div>

      {/* Textarea */}
      <div className="mb-7">
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-semibold text-slate-500">岗位描述</label>
          <span className={`text-xs font-medium ${chars>=20?'text-emerald-600':'text-slate-400'}`}>{chars} 字符</span>
        </div>
        <textarea value={jdText} onChange={e=>onChange(e.target.value)}
          placeholder="在此粘贴岗位 JD（Job Description）...&#10;内容越详细，AI 分析越精准"
          rows={12}
          className="w-full px-4 py-3.5 text-sm text-slate-700 bg-white flat-input placeholder:text-slate-300 resize-none"
        />
      </div>

      <button onClick={onAnalyze} disabled={!ok}
        className={`w-full flex items-center justify-center gap-2.5 py-3.5 rounded-lg text-[15px] font-bold transition-all duration-150
          ${ok ? 'bg-slate-900 text-white hover:bg-slate-800' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}>
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
        开始 AI 智能分析
      </button>
    </div>
  )
}
