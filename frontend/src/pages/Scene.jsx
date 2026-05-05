import { useState } from 'react'
import { aiScene, addWord, markTask } from '../api/client'

const PRESETS = [
  {label:'🚿 浴室', value:'在浴室洗澡'},
  {label:'💼 开会', value:'在公司开会'},
  {label:'📈 投资人', value:'和投资人谈项目'},
  {label:'☕ 咖啡店', value:'在咖啡店点餐'},
  {label:'📱 叫外卖', value:'叫外卖等外卖'},
  {label:'🌍 外国客户', value:'和外国客户视频通话'},
  {label:'📊 财经新闻', value:'看财经新闻'},
  {label:'🏋️ 健身房', value:'在健身房运动'},
]

export default function Scene({ today }) {
  const [scene, setScene]     = useState('')
  const [result, setResult]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [saved, setSaved]     = useState(new Set())

  const generate = async () => {
    if (!scene.trim()) return
    setLoading(true); setResult(null)
    try {
      const { data } = await aiScene(scene)
      setResult(data)
      await markTask(today, 'scene')
    } catch { alert('Error — please try again') }
    finally { setLoading(false) }
  }

  const saveWord = async (word, zh) => {
    await addWord(word, zh, scene)
    setSaved(prev => new Set([...prev, word]))
  }

  return (
    <>
      <div className="page-header">
        <div className="page-title">Scene <span className="accent">Vocab</span> Activator</div>
        <div className="page-desc">Pick a scene from your life → get the 10 words you actually need → use them now</div>
      </div>

      <div className="chip-wrap">
        {PRESETS.map(p => (
          <button key={p.value} className={`chip ${scene===p.value?'selected':''}`} onClick={() => setScene(p.value)}>
            {p.label}
          </button>
        ))}
      </div>

      <input className="bbc-input" value={scene} onChange={e => setScene(e.target.value)}
        placeholder="或者自己输入场景，比如：在医院、坐高铁..." onKeyDown={e => e.key==='Enter' && generate()} />

      <div className="flex gap-8 mt-16">
        <button className="btn-primary" onClick={generate} disabled={loading || !scene.trim()}>
          {loading ? 'Generating...' : 'Generate Words →'}
        </button>
      </div>

      {loading && <div className="spinner mt-20"><div className="spinner-dot"/><div className="spinner-dot"/><div className="spinner-dot"/> Thinking...</div>}

      {result && (
        <div className="result-box">
          <div className="result-tag">📍 Scene: {result.scene_en}</div>
          <div>
            {result.words?.map((w,i) => (
              <div key={i} style={{display:'flex',alignItems:'baseline',gap:12,paddingBottom:8,borderBottom:'1px solid var(--green-mid)',marginBottom:8,flexWrap:'wrap'}}>
                <span style={{fontFamily:'var(--mono)',fontSize:12,color:'var(--green)',minWidth:20}}>{i+1}.</span>
                <span style={{fontWeight:700,minWidth:140,fontSize:15}}>{w.word}</span>
                <span style={{color:'var(--ink-muted)',minWidth:80,fontSize:14}}>{w.zh}</span>
                <span style={{flex:1,fontSize:14,fontStyle:'italic',color:'var(--ink-soft)',minWidth:160}}>"{w.example}"</span>
                <button className="btn-secondary" style={{fontSize:12,padding:'4px 12px',flexShrink:0}} onClick={() => saveWord(w.word,w.zh)} disabled={saved.has(w.word)}>
                  {saved.has(w.word) ? '✓ Saved' : 'Save'}
                </button>
              </div>
            ))}
            {result.tip && (
              <div style={{marginTop:12,padding:'10px 14px',background:'rgba(255,255,255,0.6)',borderRadius:'var(--radius)',fontSize:14}}>
                💡 <strong>Tip:</strong> {result.tip}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
