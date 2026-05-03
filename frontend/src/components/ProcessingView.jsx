const MODS = [
  { key:'jd_analysis', label:'拆解岗位JD', icon:'01' },
  { key:'optimized_resume', label:'优化简历', icon:'02' },
  { key:'interview_questions', label:'面试问题', icon:'03' },
  { key:'tips', label:'注意事项', icon:'04' },
]

export default function ProcessingView({ progressMap }) {
  const done = MODS.every(m=>progressMap[m.key]?.status==='done')

  return (
    <div className="anim-fadeUp max-w-md mx-auto pt-10 md:pt-16">
      <div className="text-center mb-12">
        <div className="relative inline-block mb-6">
          <div className="w-20 h-20 rounded-xl bg-blue-600 flex items-center justify-center">
            <svg className="w-8 h-8 text-white anim-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"/>
            </svg>
          </div>
        </div>
        <h2 className="text-xl font-extrabold text-slate-900 mb-2">{done?'分析完成':'AI 正在分析'}</h2>
        <p className="text-sm text-slate-500">{done?'即将显示结果':'4 个模块并行处理，约需 15-30 秒'}</p>
      </div>

      <div className="space-y-2.5">
        {MODS.map((m,i)=>{
          const s = progressMap[m.key]?.status || 'pending'
          const bg = s==='done'?'bg-emerald-50 border-emerald-200':s==='error'?'bg-rose-50 border-rose-200':'bg-white border-slate-100'
          return (
            <div key={m.key} className={`flex items-center gap-3 px-4 py-3 rounded-lg border anim-fadeUp d-${i+1} ${bg}`}>
              <div className={`w-8 h-8 rounded-md flex items-center justify-center text-xs font-bold flex-shrink-0
                ${s==='done'?'bg-emerald-500 text-white':
                  s==='error'?'bg-rose-400 text-white':
                  s==='loading'?'bg-blue-500 text-white':
                  'bg-slate-100 text-slate-400'}`}>
                {s==='done'?'✓':s==='error'?'!':s==='loading'?<svg className="w-3.5 h-3.5 anim-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>:m.icon}
              </div>
              <p className={`text-sm font-semibold flex-1 ${s==='done'?'text-emerald-700':s==='error'?'text-rose-700':s==='loading'?'text-blue-700':'text-slate-400'}`}>{m.label}</p>
              {s==='loading'&&<span className="flex gap-1">{Array.from({length:3}).map((_,j)=><span key={j} className="w-1.5 h-1.5 rounded-full bg-blue-400 anim-pulse" style={{animationDelay:j*0.15+'s'}}/>)}</span>}
            </div>
          )
        })}
      </div>
    </div>
  )
}
