import { useState } from 'react'
import { aiMirror, markTask } from '../api/client'

export default function Mirror({ today }) {
  const [text, setText]       = useState('')
  const [result, setResult]   = useState(null)
  const [loading, setLoading] = useState(false)

  const run = async () => {
    if (!text.trim()) return
    setLoading(true); setResult(null)
    try {
      const { data } = await aiMirror(text)
      setResult(data)
      await markTask(today, 'mirror')
    } catch { alert('Error — try again') }
    finally { setLoading(false) }
  }

  return (
    <>
      <div className="page-header">
        <div className="page-title">Speaking <span className="accent">Mirror</span></div>
        <div className="page-desc">Write in Chinese → see 3 English versions: formal, casual, native speaker</div>
      </div>

      <label className="field-label">What do you want to say? (Chinese)</label>
      <textarea className="bbc-textarea" rows={3} value={text} onChange={e => setText(e.target.value)}
        placeholder="例如：我觉得这个项目很有潜力，但竞争很激烈，需要快速找到差异化..." />

      <div className="flex gap-8 mt-16">
        <button className="btn-primary" onClick={run} disabled={loading || !text.trim()}>
          {loading ? 'Translating...' : 'Show 3 Versions →'}
        </button>
      </div>

      {loading && <div className="spinner mt-20"><div className="spinner-dot"/><div className="spinner-dot"/><div className="spinner-dot"/> Thinking...</div>}

      {result && (
        <div style={{animation:'fadeIn 0.3s ease'}}>
          <div className="mirror-grid">
            {[
              {cls:'formal', label:'📋 Formal / Business', text:result.formal},
              {cls:'casual', label:'💬 Casual / Friendly',  text:result.casual},
              {cls:'native', label:'🎙️ Native Speaker',     text:result.native},
            ].map(v => (
              <div key={v.cls} className={`mirror-card ${v.cls}`}>
                <div className="mirror-label">{v.label}</div>
                <div className="mirror-text">{v.text}</div>
              </div>
            ))}
          </div>
          {result.insight && (
            <div className="result-box" style={{borderLeftColor:'var(--amber)',background:'#fff8e6',borderColor:'#f5d88a',marginTop:14}}>
              <div className="result-tag" style={{color:'var(--amber)'}}>💡 Key Insight</div>
              <div style={{fontSize:14,color:'var(--ink-soft)'}}>{result.insight}</div>
            </div>
          )}
        </div>
      )}
    </>
  )
}
