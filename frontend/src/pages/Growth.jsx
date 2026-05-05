import { useState, useEffect } from 'react'
import { aiEvolution, getStats, getWords } from '../api/client'

export default function Growth() {
  const [early, setEarly]     = useState('')
  const [recent, setRecent]   = useState('')
  const [result, setResult]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [stats, setStats]     = useState(null)
  const [words, setWords]     = useState([])

  useEffect(() => {
    getStats().then(({ data }) => setStats(data)).catch(()=>{})
    getWords().then(({ data }) => setWords(data)).catch(()=>{})
  }, [])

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
      <div className="page-header">
        <div className="page-title">My <span className="accent">Growth</span></div>
        <div className="page-desc">Track your journey · see numbers · compare your writing over time</div>
      </div>

      {stats && (
        <div className="stats-grid" style={{marginBottom:24}}>
          <div className="stat-card"><div className="stat-num">{stats.streak}</div><div className="stat-label">Day Streak</div></div>
          <div className="stat-card"><div className="stat-num">{stats.total_days}</div><div className="stat-label">Total Days</div></div>
          <div className="stat-card"><div className="stat-num">{stats.total_words}</div><div className="stat-label">Words Saved</div></div>
          <div className="stat-card"><div className="stat-num">{stats.total_sessions}</div><div className="stat-label">AI Sessions</div></div>
        </div>
      )}

      {words.length > 0 && (
        <>
          <div style={{fontFamily:'var(--mono)',fontSize:11,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.1em',color:'var(--ink-muted)',marginBottom:10}}>
            My Word Bank ({words.length})
          </div>
          <div style={{display:'flex',flexWrap:'wrap',gap:6,marginBottom:24}}>
            {words.slice(0,24).map((w,i) => (
              <span key={i} className="word-tag">
                {w.word} <span className="word-tag-zh">· {w.translation}</span>
              </span>
            ))}
            {words.length > 24 && <span style={{fontSize:13,color:'var(--ink-muted)',padding:'5px 6px'}}>+{words.length-24} more</span>}
          </div>
        </>
      )}

      <hr className="divider" />

      <div style={{fontWeight:800,fontSize:18,marginBottom:4}}>Writing <span style={{color:'var(--green)'}}>Evolution</span></div>
      <div style={{fontSize:14,color:'var(--ink-muted)',marginBottom:18}}>Paste early vs recent writing → AI tells you exactly how you've grown</div>

      <div className="evo-grid">
        <div>
          <div className="evo-label">📅 Early writing (Week 1)</div>
          <textarea className="bbc-textarea" rows={5} value={early} onChange={e => setEarly(e.target.value)}
            placeholder="Paste something you wrote when you first started..." />
        </div>
        <div>
          <div className="evo-label">✨ Recent writing (now)</div>
          <textarea className="bbc-textarea" rows={5} value={recent} onChange={e => setRecent(e.target.value)}
            placeholder="Paste something you wrote recently..." />
        </div>
      </div>

      <button className="btn-primary" onClick={run} disabled={loading || !early.trim() || !recent.trim()}>
        {loading ? 'Analyzing...' : 'Analyze My Growth →'}
      </button>

      {loading && <div className="spinner mt-20"><div className="spinner-dot"/><div className="spinner-dot"/><div className="spinner-dot"/> Analyzing...</div>}

      {result && (
        <div className="result-box" style={{borderLeftColor:'var(--green)',marginTop:20}}>
          <div style={{marginBottom:14,padding:'12px 14px',background:'rgba(255,255,255,0.6)',borderRadius:'var(--radius)',lineHeight:1.7}}>
            <strong>🚀 Verdict</strong><br/>{result.verdict}
          </div>
          {result.improved?.length > 0 && (
            <div style={{marginBottom:12}}>
              <strong style={{color:'var(--green)'}}>📈 What Improved</strong>
              <ul style={{marginTop:6,paddingLeft:20,lineHeight:1.9,fontSize:14}}>
                {result.improved.map((item,i) => <li key={i}>{item}</li>)}
              </ul>
            </div>
          )}
          {result.still_working?.length > 0 && (
            <div style={{marginBottom:12}}>
              <strong style={{color:'var(--amber)'}}>⚠️ Still Working On</strong>
              <ul style={{marginTop:6,paddingLeft:20,lineHeight:1.9,fontSize:14}}>
                {result.still_working.map((item,i) => <li key={i}>{item}</li>)}
              </ul>
            </div>
          )}
          {result.next_level?.length > 0 && (
            <div>
              <strong style={{color:'var(--blue)'}}>💪 Next Level</strong>
              <ul style={{marginTop:6,paddingLeft:20,lineHeight:1.9,fontSize:14}}>
                {result.next_level.map((item,i) => <li key={i}>{item}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}
    </>
  )
}
