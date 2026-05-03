import { useState, useCallback, Component } from 'react'
import { extractText } from './api/fileParser'
import { runAll } from './api/deepseek'
import ResumeUpload from './components/ResumeUpload'
import JdInput from './components/JdInput'
import ProcessingView from './components/ProcessingView'
import ResultsView from './components/ResultsView'

class ErrorBoundary extends Component {
  constructor(p) { super(p); this.state = { err:null } }
  static getDerivedStateFromError(e) { return { err:e } }
  render() {
    if (this.state.err) return (
      <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center">
        <div className="w-14 h-14 rounded-xl bg-rose-50 flex items-center justify-center mb-5">
          <svg className="w-7 h-7 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"/></svg>
        </div>
        <h2 className="text-lg font-bold mb-2">出了点问题</h2>
        <p className="text-sm text-slate-500 mb-6">{this.state.err.message}</p>
        <button onClick={()=>window.location.reload()} className="px-5 py-2.5 bg-slate-900 text-white text-sm font-semibold rounded-lg hover:bg-slate-800 transition-colors">刷新页面</button>
      </div>
    )
    return this.props.children
  }
}

const LABELS = ['上传简历', '输入岗位JD', 'AI分析中', '查看结果']

export default function App() {
  const [step, setStep] = useState(0)
  const [resumeText, setResumeText] = useState('')
  const [filename, setFilename] = useState('')
  const [jdText, setJdText] = useState('')
  const [results, setResults] = useState({})
  const [progress, setProgress] = useState({})
  const [activeTab, setActiveTab] = useState(0)

  const handleFile = useCallback(async (file) => {
    const text = await extractText(file)
    setResumeText(text)
    setFilename(file.name)
    setStep(1)
  }, [])

  const handleAnalyze = useCallback(async () => {
    setStep(2)
    setProgress({})
    const data = await runAll(jdText, resumeText, (key, info) => { setProgress(p=>({...p,[key]:info})) })
    setResults(data)
    setStep(3)
    setActiveTab(0)
  }, [jdText, resumeText])

  const reset = () => { setStep(0); setResumeText(''); setFilename(''); setJdText(''); setResults({}); setProgress({}); setActiveTab(0) }

  return (
    <ErrorBoundary>
    <div className="min-h-screen bg-slate-50">
      <header className="flat-header sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
            </div>
            <span className="text-[15px] font-bold tracking-tight text-slate-800">Resume<span className="text-blue-600">AI</span></span>
          </div>
          <div className="flex items-center gap-4">
            {step > 0 && step !== 2 && <button onClick={reset} className="text-[13px] font-medium text-slate-400 hover:text-slate-600 transition-colors">重新开始</button>}
          </div>
        </div>
      </header>

      {/* Step indicator */}
      <div className="max-w-2xl mx-auto px-6 pt-6 pb-1">
        <div className="flex items-center">
          {LABELS.map((l, i) => (
            <div key={l} className="flex items-center flex-1 last:flex-none">
              <div className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold transition-all duration-300
                  ${i < step ? 'bg-blue-600 text-white' :
                    i === step ? 'bg-blue-600 text-white ring-4 ring-blue-100' : 'bg-slate-200 text-slate-400'}`}>
                  {i < step ? '✓' : i + 1}
                </div>
                <span className={`text-[13px] font-medium hidden sm:block ${i <= step ? 'text-slate-700' : 'text-slate-300'}`}>{l}</span>
              </div>
              {i < LABELS.length-1 && <div className={`flex-1 mx-2 h-0.5 rounded-full transition-all duration-500 ${i<step?'bg-blue-400':'bg-slate-200'}`}/>}
            </div>
          ))}
        </div>
      </div>

      <main className="max-w-3xl mx-auto px-6 pb-24 pt-6">
        {step === 0 && <ResumeUpload onDone={handleFile} />}
        {step === 1 && <JdInput filename={filename} resumeText={resumeText} jdText={jdText} onChange={setJdText} onAnalyze={handleAnalyze} />}
        {step === 2 && <ProcessingView progressMap={progress} />}
        {step === 3 && <ResultsView results={results} activeTab={activeTab} onTabChange={setActiveTab} />}
      </main>

      <footer className="text-center py-6 text-[11px] text-slate-300">Powered by DeepSeek · 浏览器本地运行</footer>
    </div>
    </ErrorBoundary>
  )
}
