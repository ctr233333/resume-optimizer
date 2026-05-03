import { useState, useRef, useCallback } from 'react'

export default function ResumeUpload({ onDone }) {
  const [drag, setDrag] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const ref = useRef(null)

  const handle = useCallback(async (file) => {
    if (!file) return
    const ext = file.name.toLowerCase().split('.').pop()
    if (!['pdf', 'docx', 'doc'].includes(ext)) { setError('请上传 PDF 或 Word (.docx) 格式'); return }
    setError(''); setLoading(true)
    try { await onDone(file) } catch (e) { setError(e.message); setLoading(false) }
  }, [onDone])

  return (
    <div className="anim-fadeUp max-w-xl mx-auto pt-8 md:pt-14">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold tracking-wide mb-4">Step 01</div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mb-2">上传简历</h2>
        <p className="text-sm text-slate-500 max-w-sm mx-auto">支持 PDF 和 Word (.docx) 格式，浏览器本地解析，不上传服务器</p>
      </div>

      <div
        onDrop={e=>{e.preventDefault();setDrag(false);handle(e.dataTransfer.files[0])}}
        onDragOver={e=>{e.preventDefault();setDrag(true)}}
        onDragLeave={()=>setDrag(false)}
        onClick={()=>!loading&&ref.current?.click()}
        className={`relative rounded-xl border-2 border-dashed p-10 md:p-14 text-center cursor-pointer transition-all duration-150
          ${drag ? 'border-blue-400 bg-blue-50/50' : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50'}`}
      >
        {loading ? (
          <div>
            <div className="relative mx-auto mb-5 w-20 h-20">
              <div className="absolute inset-0 rounded-xl border-2 border-blue-200 anim-spin" style={{animationDuration:'3s'}}/>
              <div className="absolute inset-2 rounded-lg border-2 border-blue-300 anim-spin" style={{animationDirection:'reverse',animationDuration:'2s'}}/>
              <div className="absolute inset-5 rounded-md bg-blue-50 flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-400 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>
              </div>
            </div>
            <p className="font-semibold text-slate-600 text-[15px]">解析中...</p>
            <p className="text-sm text-slate-400 mt-1">提取文本内容</p>
          </div>
        ) : (
          <div>
            <div className="mx-auto mb-5 w-16 h-16 rounded-xl bg-blue-50 flex items-center justify-center">
              <svg className="w-8 h-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"/></svg>
            </div>
            <p className="text-[15px] font-semibold text-slate-700 mb-1">{drag ? '松开即可上传' : '拖拽文件到此处'}</p>
            <p className="text-sm text-slate-400">或点击选择 PDF / Word 文件</p>
            <input ref={ref} type="file" accept=".pdf,.docx,.doc" className="hidden" onChange={e=>handle(e.target.files[0])}/>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-4 anim-fadeIn">
          <div className="flex items-start gap-3 p-4 bg-rose-50 border border-rose-200 rounded-lg">
            <svg className="w-5 h-5 text-rose-400 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"/></svg>
            <div><p className="text-sm font-semibold text-rose-700">解析失败</p><p className="text-sm text-rose-600 mt-0.5">{error}</p></div>
          </div>
        </div>
      )}

      <div className="mt-8 flex items-center justify-center gap-6 text-xs text-slate-300">
        <span className="flex items-center gap-1.5"><svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>安全本地解析</span>
        <span className="flex items-center gap-1.5"><svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>AI仅在分析时调用</span>
      </div>
    </div>
  )
}
