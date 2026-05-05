// ── MIRROR ────────────────────────────────────────────────────
import { useState } from 'react'
import { aiMirror, markTask } from '../api/client'

export function Mirror({ today }) {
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
      <div className="sec-head"><em>Speaking</em> Mirror</div>
      <div className="sec-desc">Write in Chinese → see 3 English versions: formal, casual, native</div>

      <textarea className="paper-textarea" rows={3} value={text} onChange={e => setText(e.target.value)}
        placeholder="例如：我觉得这个项目很有潜力，但竞争很激烈，需要快速找到差异化..." />

      <div className="flex gap-8 mt-18">
        <button className="ink-btn" onClick={run} disabled={loading || !text.trim()}>
          {loading ? 'Translating...' : 'Show 3 Versions 🪞'}
        </button>
      </div>

      {loading && <div className="spinner mt-20">Thinking</div>}

      {result && (
        <div style={{animation:'fadeIn 0.3s ease'}}>
          <div className="mirror-grid" style={{marginTop:20}}>
            {[
              {cls:'formal', label:'📋 Formal',   text: result.formal},
              {cls:'casual', label:'💬 Casual',   text: result.casual},
              {cls:'native', label:'🎙️ Native',   text: result.native},
            ].map(v => (
              <div key={v.cls} className={`mirror-card ${v.cls}`}>
                <div className="mirror-label">{v.label}</div>
                <div className="mirror-text">{v.text}</div>
              </div>
            ))}
          </div>
          {result.insight && (
            <div className="result-paper" style={{borderLeftColor:'var(--amber)', marginTop:12}}>
              <div className="result-tag" style={{color:'var(--amber)', borderColor:'rgba(183,121,31,0.3)'}}>Key Insight</div>
              <div className="result-inner">{result.insight}</div>
            </div>
          )}
        </div>
      )}
    </>
  )
}

// ── DISSECT ───────────────────────────────────────────────────
export function Dissect({ today }) {
  const [text, setText]       = useState('')
  const [result, setResult]   = useState(null)
  const [loading, setLoading] = useState(false)
  const { aiDissect, markTask: mt } = require('../api/client')

  const SAMPLE = `The Federal Reserve held interest rates steady on Wednesday, with officials signaling they need more confidence that inflation is heading toward their 2% target before cutting borrowing costs. Fed Chair Jerome Powell said the central bank remains data-dependent and is in no rush to ease monetary policy, even as labor market conditions show signs of cooling.`

  const run = async () => {
    if (!text.trim()) return
    setLoading(true); setResult(null)
    try {
      const { data } = await aiDissect(text)
      setResult(data)
      await mt(today, 'dissect')
    } catch { alert('Error — try again') }
    finally { setLoading(false) }
  }

  return (
    <>
      <div className="sec-head">News <em>Dissector</em></div>
      <div className="sec-desc">Paste Bloomberg / FT / Economist text → full breakdown in plain English</div>

      <textarea className="paper-textarea" rows={5} value={text} onChange={e => setText(e.target.value)}
        placeholder="Paste any English financial news paragraph here..." />

      <div className="flex gap-8 mt-18">
        <button className="ink-btn" onClick={run} disabled={loading || !text.trim()}>
          {loading ? 'Analyzing...' : 'Dissect It 🔍'}
        </button>
        <button className="ghost-btn" onClick={() => setText(SAMPLE)}>Load Sample</button>
      </div>

      {loading && <div className="spinner mt-20">Thinking</div>}

      {result && (
        <div className="result-paper" style={{marginTop:22, animation:'fadeIn 0.3s ease'}}>
          <div className="result-inner">

            <div style={{marginBottom:14}}>
              <div style={{fontFamily:'var(--mono)', fontSize:10, textTransform:'uppercase', letterSpacing:'0.15em', color:'var(--blue-pen)', marginBottom:8}}>🔑 Key Terms</div>
              {result.key_terms?.map((t,i) => (
                <div key={i} style={{display:'flex', gap:10, marginBottom:4}}>
                  <span style={{fontWeight:600, minWidth:160}}>{t.term}</span>
                  <span style={{color:'var(--ink-muted)', minWidth:80}}>{t.zh}</span>
                  <span style={{fontStyle:'italic', fontSize:14}}>{t.definition}</span>
                </div>
              ))}
            </div>

            <hr className="divider" />

            <div style={{marginBottom:14}}>
              <div style={{fontFamily:'var(--mono)', fontSize:10, textTransform:'uppercase', letterSpacing:'0.15em', color:'var(--red-pen)', marginBottom:8}}>🧩 Hard Sentence</div>
              <div style={{marginBottom:6, fontStyle:'italic', color:'var(--ink-soft)'}}>{result.hard_sentence?.original}</div>
              <div style={{padding:'8px 12px', background:'rgba(192,57,43,0.05)', borderLeft:'2px solid var(--red-pen)', borderRadius:'0 3px 3px 0', fontSize:14}}>
                {result.hard_sentence?.breakdown}
              </div>
            </div>

            <hr className="divider" />

            <div style={{marginBottom:14}}>
              <div style={{fontFamily:'var(--mono)', fontSize:10, textTransform:'uppercase', letterSpacing:'0.15em', color:'var(--green-pen)', marginBottom:8}}>💡 Simplified</div>
              <div>{result.simplified}</div>
            </div>

            <hr className="divider" />

            <div>
              <div style={{fontFamily:'var(--mono)', fontSize:10, textTransform:'uppercase', letterSpacing:'0.15em', color:'var(--amber)', marginBottom:8}}>🎯 What It Really Means</div>
              <div>{result.real_meaning}</div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

// ── GROWTH / EVOLUTION ────────────────────────────────────────
export function Growth() {
  const [early, setEarly]     = useState('')
  const [recent, setRecent]   = useState('')
  const [result, setResult]   = useState(null)
  const [loading, setLoading] = useState(false)
  const { aiEvolution } = require('../api/client')

  const run = async () => {
    if (!early.trim() || !recent.trim()) return alert('Please fill both fields!')
    setLoading(true); setResult(null)
    try {
      const { data } = await aiEvolution(early, recent)
      setResult(data)
    } catch { alert('Error — try again') }
    finally { setLoading(false) }
  }

  return (
    <>
      <div className="sec-head">My <em>Growth</em> History</div>
      <div className="sec-desc">Paste early writing vs recent writing → see exactly how you've improved</div>

      <div className="evo-grid">
        <div>
          <div className="evo-label">📅 Early writing (Week 1)</div>
          <textarea className="paper-textarea" rows={5} value={early} onChange={e => setEarly(e.target.value)}
            placeholder="Paste something you wrote when you first started..." />
        </div>
        <div>
          <div className="evo-label">✨ Recent writing (now)</div>
          <textarea className="paper-textarea" rows={5} value={recent} onChange={e => setRecent(e.target.value)}
            placeholder="Paste something you wrote recently..." />
        </div>
      </div>

      <button className="ink-btn" onClick={run} disabled={loading || !early.trim() || !recent.trim()}>
        {loading ? 'Analyzing...' : 'Analyze My Growth 📈'}
      </button>

      {loading && <div className="spinner mt-20">Thinking</div>}

      {result && (
        <div className="result-paper" style={{borderLeftColor:'var(--green-pen)', marginTop:22, animation:'fadeIn 0.3s ease'}}>
          <div className="result-tag" style={{color:'var(--green-pen)', borderColor:'rgba(45,106,79,0.3)'}}>Progress Report</div>
          <div className="result-inner">

            <div style={{marginBottom:14, padding:'10px 14px', background:'rgba(37,99,168,0.06)', borderRadius:4}}>
              <strong>🚀 Verdict</strong><br/>{result.verdict}
            </div>

            {result.improved?.length > 0 && (
              <div style={{marginBottom:14}}>
                <strong style={{color:'var(--green-pen)'}}>📈 What Improved</strong>
                <ul style={{marginTop:6, paddingLeft:20}}>
                  {result.improved.map((item, i) => <li key={i} style={{marginBottom:4}}>{item}</li>)}
                </ul>
              </div>
            )}

            {result.still_working?.length > 0 && (
              <div style={{marginBottom:14}}>
                <strong style={{color:'var(--amber)'}}>⚠️ Still Working On</strong>
                <ul style={{marginTop:6, paddingLeft:20}}>
                  {result.still_working.map((item, i) => <li key={i} style={{marginBottom:4}}>{item}</li>)}
                </ul>
              </div>
            )}

            {result.next_level?.length > 0 && (
              <div>
                <strong style={{color:'var(--red-pen)'}}>💪 Next Level</strong>
                <ul style={{marginTop:6, paddingLeft:20}}>
                  {result.next_level.map((item, i) => <li key={i} style={{marginBottom:4}}>{item}</li>)}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
