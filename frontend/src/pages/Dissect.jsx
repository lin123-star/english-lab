import { useState } from 'react'
import { aiDissect, markTask } from '../api/client'

const SAMPLE = `The Federal Reserve held interest rates steady on Wednesday, with officials signaling they need more confidence that inflation is heading toward their 2% target before cutting borrowing costs. Fed Chair Jerome Powell said the central bank remains data-dependent and is in no rush to ease monetary policy, even as labor market conditions show signs of cooling.`

export default function Dissect({ today }) {
  const [text, setText]       = useState('')
  const [result, setResult]   = useState(null)
  const [loading, setLoading] = useState(false)

  const run = async () => {
    if (!text.trim()) return
    setLoading(true); setResult(null)
    try {
      const { data } = await aiDissect(text)
      setResult(data)
      await markTask(today, 'dissect')
    } catch { alert('Error — try again') }
    finally { setLoading(false) }
  }

  return (
    <>
      <div className="page-header">
        <div className="page-title">News <span className="accent">Dissector</span></div>
        <div className="page-desc">Paste Bloomberg / FT / Economist text → full breakdown in plain English</div>
      </div>

      <label className="field-label">Paste your news paragraph</label>
      <textarea className="bbc-textarea" rows={5} value={text} onChange={e => setText(e.target.value)}
        placeholder="Paste any English financial news paragraph here..." />

      <div className="flex gap-8 mt-16">
        <button className="btn-primary" onClick={run} disabled={loading || !text.trim()}>
          {loading ? 'Analyzing...' : 'Dissect It →'}
        </button>
        <button className="btn-secondary" onClick={() => setText(SAMPLE)}>Load Sample</button>
      </div>

      {loading && <div className="spinner mt-20"><div className="spinner-dot"/><div className="spinner-dot"/><div className="spinner-dot"/> Analyzing...</div>}

      {result && (
        <div style={{marginTop:20, animation:'fadeIn 0.3s ease'}}>

          <div style={{marginBottom:16,padding:16,background:'var(--bg-soft)',border:'1px solid var(--border)',borderRadius:'var(--radius)'}}>
            <div style={{fontFamily:'var(--mono)',fontSize:11,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.1em',color:'var(--blue)',marginBottom:10}}>🔑 Key Terms</div>
            {result.key_terms?.map((t,i) => (
              <div key={i} style={{display:'flex',flexWrap:'wrap',gap:'4px 12px',marginBottom:6,fontSize:14}}>
                <span style={{fontWeight:700,minWidth:150}}>{t.term}</span>
                <span style={{color:'var(--ink-muted)',minWidth:80}}>{t.zh}</span>
                <span style={{fontStyle:'italic',color:'var(--ink-soft)'}}>{t.definition}</span>
              </div>
            ))}
          </div>

          <div style={{marginBottom:16,padding:16,background:'#fdecea',border:'1px solid #f5c0bc',borderLeft:'4px solid var(--red)',borderRadius:'0 var(--radius) var(--radius) 0'}}>
            <div style={{fontFamily:'var(--mono)',fontSize:11,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.1em',color:'var(--red)',marginBottom:8}}>🧩 Hard Sentence</div>
            <div style={{fontStyle:'italic',color:'var(--ink-soft)',marginBottom:8,fontSize:14}}>"{result.hard_sentence?.original}"</div>
            <div style={{fontSize:14,color:'var(--ink)'}}>{result.hard_sentence?.breakdown}</div>
          </div>

          <div style={{marginBottom:16,padding:16,background:'var(--green-light)',border:'1px solid var(--green-mid)',borderLeft:'4px solid var(--green)',borderRadius:'0 var(--radius) var(--radius) 0'}}>
            <div style={{fontFamily:'var(--mono)',fontSize:11,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.1em',color:'var(--green)',marginBottom:8}}>💡 Simplified Version</div>
            <div style={{fontSize:15}}>{result.simplified}</div>
          </div>

          <div style={{padding:16,background:'#fff8e6',border:'1px solid #f5d88a',borderLeft:'4px solid var(--amber)',borderRadius:'0 var(--radius) var(--radius) 0'}}>
            <div style={{fontFamily:'var(--mono)',fontSize:11,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.1em',color:'var(--amber)',marginBottom:8}}>🎯 What It Really Means</div>
            <div style={{fontSize:15}}>{result.real_meaning}</div>
          </div>
        </div>
      )}
    </>
  )
}
