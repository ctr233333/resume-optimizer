import { useState } from 'react'
import { downloadResume, downloadQuestions, downloadTips } from '../api/docx'

const TABS = [
  { key:'optimized_resume', label:'优化简历', idx:0 },
  { key:'jd_analysis', label:'JD 拆解', idx:1 },
  { key:'interview_questions', label:'面试问题', idx:2 },
  { key:'tips', label:'注意事项', idx:3 },
]

export default function ResultsView({ results, activeTab, onTabChange }) {
  return (
    <div className="anim-fadeUp">
      <div className="flex border-b border-slate-200 mb-8 gap-1 -mx-1">
        {TABS.map(t=>{
          const hasData = results[t.key] && !results[t.key]?.error
          return (
            <button key={t.key} onClick={()=>onTabChange(t.idx)}
              className={`relative px-4 py-3 text-sm font-semibold transition-colors whitespace-nowrap
                ${t.idx===activeTab ? 'text-slate-900' : 'text-slate-400 hover:text-slate-600'}`}>
              {t.label}
              {hasData && <span className="absolute top-2 right-1 w-1.5 h-1.5 rounded-full bg-emerald-500"/>}
              {t.idx===activeTab && <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-blue-600 rounded-full"/>}
            </button>
          )
        })}
      </div>

      <div className="min-h-[400px]">
        {activeTab===0 && <ResumeTab data={results.optimized_resume}/>}
        {activeTab===1 && <JdTab data={results.jd_analysis}/>}
        {activeTab===2 && <QuestionsTab data={results.interview_questions}/>}
        {activeTab===3 && <TipsTab data={results.tips}/>}
      </div>
    </div>
  )
}

/* ── Resume Tab ── */
function ResumeTab({ data }) {
  const [dl, setDl] = useState(false)
  if (!data) return <Skeleton/>
  if (data.error) return <Err msg={data.error}/>
  const c = data.content||''
  const doDl = async ()=>{ setDl(true); try{await downloadResume(c)}catch(e){alert(e.message)}; setDl(false) }

  return (
    <div className="anim-fadeUp">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900">优化后的简历</h3>
          <p className="text-[13px] text-slate-400 mt-0.5">基于原文保守润色，不编造经历</p>
        </div>
        <button onClick={doDl} disabled={dl}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-[13px] font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-60">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
          {dl?'下载中':'下载 Word'}
        </button>
      </div>
      <div className="card p-6 md:p-8">
        <pre className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap font-sans">{c}</pre>
      </div>
    </div>
  )
}

/* ── JD Analysis Tab ── */
function JdTab({ data }) {
  if (!data) return <Skeleton/>
  if (data.error) return <Err msg={data.error}/>

  const cards = [
    data.summary && { t:'岗位概述', body:<p className="text-sm text-slate-600 leading-relaxed">{data.summary}</p> },
    data.responsibilities?.length>0 && { t:'核心职责', body:<Bullets items={data.responsibilities}/> },
    data.hard_skills?.length>0 && { t:'硬技能', body:<Tags items={data.hard_skills} color="blue"/> },
    data.soft_skills?.length>0 && { t:'软素质', body:<Tags items={data.soft_skills} color="amber"/> },
    data.keywords?.length>0 && { t:'关键词', body:<Tags items={data.keywords} color="emerald"/> },
    data.industry_note && { t:'行业洞察', body:<p className="text-sm text-slate-600 leading-relaxed">{data.industry_note}</p> },
    data.culture_hints?.length>0 && { t:'文化适配', body:<Bullets items={data.culture_hints}/> },
    data.growth_path && { t:'发展路径', body:<p className="text-sm text-slate-600">{data.growth_path}</p> },
  ].filter(Boolean)

  return (
    <div className="anim-fadeUp space-y-5">
      <div><h3 className="text-lg font-extrabold text-slate-900 mb-1">岗位深度拆解</h3><p className="text-[13px] text-slate-400">理解 JD 背后的真实需求</p></div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {cards.map((c,i)=>(
          <MiniCard key={i} title={c.t}>{c.body}</MiniCard>
        ))}
      </div>
    </div>
  )
}

/* ── Questions Tab ── */
function QuestionsTab({ data }) {
  const [dl, setDl] = useState(false)
  if (!data) return <Skeleton/>
  if (data.error) return <Err msg={data.error}/>
  const qs = data.questions||[]
  const cats = [...new Set(qs.map(q=>q.category))]
  const doDl = async()=>{ setDl(true); try{await downloadQuestions(data)}catch(e){alert(e.message)}; setDl(false) }

  return (
    <div className="anim-fadeUp space-y-6">
      <div className="flex items-center justify-between">
        <div><h3 className="text-lg font-extrabold text-slate-900 mb-1">面试问题预测</h3><p className="text-[13px] text-slate-400">{qs.length} 个问题 · 按类别分类</p></div>
        <button onClick={doDl} disabled={dl}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-[13px] font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-60">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
          {dl?'导出中':'导出 Word'}
        </button>
      </div>
      {cats.map(cat=>{
        const catQs = qs.filter(q=>q.category===cat)
        return (
          <div key={cat}>
            <h4 className="text-sm font-bold text-blue-700 mb-3 ml-1">{cat}</h4>
            <div className="space-y-3">
              {catQs.map((q,i)=><QCard key={i} q={q} idx={i+1}/>)}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function QCard({ q, idx }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="card overflow-hidden">
      <button onClick={()=>setOpen(!open)} className="w-full px-5 py-4 flex items-start gap-3 text-left hover:bg-slate-50 transition-colors">
        <span className="w-6 h-6 rounded-md bg-blue-50 text-blue-600 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{idx}</span>
        <span className="flex-1 text-sm font-medium text-slate-800 leading-relaxed">{q.question}</span>
        <svg className={`w-4 h-4 text-slate-400 flex-shrink-0 mt-1 transition-transform duration-200 ${open?'rotate-180':''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/></svg>
      </button>
      {open && (
        <div className="px-5 pb-4 space-y-3 anim-slideUp">
          {q.intent && <div className="pl-9"><p className="text-[11px] font-bold text-slate-400 uppercase mb-1">考察意图</p><p className="text-sm text-slate-600">{q.intent}</p></div>}
          {q.tips && <div className="pl-9"><p className="text-[11px] font-bold text-slate-400 uppercase mb-1">回答建议</p><p className="text-sm text-slate-600">{q.tips}</p></div>}
        </div>
      )}
    </div>
  )
}

/* ── Tips Tab（已移除着装建议）── */
function TipsTab({ data }) {
  const [dl, setDl] = useState(false)
  if (!data) return <Skeleton/>
  if (data.error) return <Err msg={data.error}/>
  const doDl = async()=>{ setDl(true); try{await downloadTips(data)}catch(e){alert(e.message)}; setDl(false) }

  const items = [
    data.preparation?.length>0 && { t:'面试前准备', items:data.preparation },
    data.during?.length>0 && { t:'面试中注意', items:data.during },
    data.questions_to_ask?.length>0 && { t:'建议反问', items:data.questions_to_ask },
    data.pitfalls?.length>0 && { t:'常见雷区', items:data.pitfalls },
    data.follow_up && { t:'面试后跟进', items:[data.follow_up] },
    data.salary && { t:'谈薪注意', items:[data.salary] },
  ].filter(Boolean)

  return (
    <div className="anim-fadeUp space-y-5">
      <div className="flex items-center justify-between">
        <div><h3 className="text-lg font-extrabold text-slate-900 mb-1">面试注意事项</h3><p className="text-[13px] text-slate-400">全面准备，从容应对</p></div>
        <button onClick={doDl} disabled={dl}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-[13px] font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-60">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
          {dl?'导出中':'导出 Word'}
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((it,i)=>(
          <MiniCard key={i} title={it.t}><Bullets items={it.items}/></MiniCard>
        ))}
      </div>
    </div>
  )
}

/* ── Shared ── */
function MiniCard({ title, children }) {
  return <div className="card p-5"><h4 className="text-[13px] font-bold text-slate-800 mb-3">{title}</h4>{children}</div>
}
function Bullets({ items }) {
  return <ul className="space-y-2">{items.map((x,i)=><li key={i} className="flex items-start gap-2 text-[13px] text-slate-600 leading-relaxed"><span className="text-slate-300 mt-1 flex-shrink-0">•</span>{x}</li>)}</ul>
}
function Tags({ items, color }) {
  const map = { blue:'bg-blue-50 text-blue-700', amber:'bg-amber-50 text-amber-700', emerald:'bg-emerald-50 text-emerald-700' }
  return <div className="flex flex-wrap gap-2">{items.map((x,i)=><span key={i} className={`px-2.5 py-1 rounded-md text-xs font-medium ${map[color]||''}`}>{x}</span>)}</div>
}
function Skeleton() {
  return <div className="flex flex-col items-center justify-center py-20 text-slate-300"><svg className="w-10 h-10 mb-3 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg><p className="text-sm">加载中...</p></div>
}
function Err({ msg }) {
  return <div className="flex flex-col items-center justify-center py-20 text-rose-400"><svg className="w-10 h-10 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"/></svg><p className="text-sm">生成失败</p><p className="text-xs mt-1">{msg}</p></div>
}
