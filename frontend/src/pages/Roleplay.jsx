import { useState, useRef, useEffect } from 'react'
import { aiRoleplay, getRoleOpener, markTask } from '../api/client'

const ROLES = [
  {id:'client',      icon:'💼', name:'Foreign Client'  },
  {id:'investor',    icon:'📊', name:'Investor'        },
  {id:'interviewer', icon:'🎙️', name:'Interviewer'     },
  {id:'friend',      icon:'☕', name:'New Friend'      },
]

export default function Roleplay({ today }) {
  const [roleId, setRoleId]     = useState('client')
  const [messages, setMessages] = useState([])
  const [input, setInput]       = useState('')
  const [loading, setLoading]   = useState(false)
  const [marked, setMarked]     = useState(false)
  const threadRef = useRef(null)

  useEffect(() => {
    getRoleOpener(roleId).then(({ data }) => {
      setMessages([{ from:'ai', text:data.opener, note:null }])
      setInput('')
    })
  }, [roleId])

  useEffect(() => {
    if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight
  }, [messages])

  const send = async () => {
    const msg = input.trim()
    if (!msg || loading) return
    setInput('')
    setMessages(prev => [...prev, { from:'user', text:msg, note:null }])
    setLoading(true)

    const history = messages.filter((_,i) => i>0).map(m => ({
      role: m.from==='user' ? 'user' : 'model', content: m.text
    }))

    try {
      const { data } = await aiRoleplay(roleId, history, msg)
      setMessages(prev => [...prev, { from:'ai', text:data.reply, note:data.note }])
      if (!marked) { await markTask(today,'roleplay'); setMarked(true) }
    } catch {
      setMessages(prev => [...prev, { from:'ai', text:'Connection error. Try again!', note:null }])
    }
    finally { setLoading(false) }
  }

  const role = ROLES.find(r => r.id === roleId)

  return (
    <>
      <div className="page-header">
        <div className="page-title">Roleplay <span className="accent">Arena</span></div>
        <div className="page-desc">Choose a character → talk in English → get corrected in real time</div>
      </div>

      <div className="role-grid">
        {ROLES.map(r => (
          <div key={r.id} className={`role-card ${roleId===r.id?'selected':''}`} onClick={() => setRoleId(r.id)}>
            <div className="role-icon">{r.icon}</div>
            <div className="role-name">{r.name}</div>
          </div>
        ))}
      </div>

      <div className="chat-thread" ref={threadRef}>
        {messages.map((m,i) => (
          <div key={i} className={`chat-msg ${m.from==='user'?'user':''}`}>
            <div className="chat-av">{m.from==='user'?'You':role.icon}</div>
            <div>
              <div className="chat-bubble">{m.text}</div>
              {m.note && <div className="chat-note">✏️ {m.note}</div>}
            </div>
          </div>
        ))}
        {loading && (
          <div className="chat-msg">
            <div className="chat-av">{role.icon}</div>
            <div className="chat-bubble">
              <span className="spinner" style={{padding:0}}>
                <span className="spinner-dot"/><span className="spinner-dot"/><span className="spinner-dot"/>
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="chat-input-row">
        <input className="bbc-input" style={{flex:1}} value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key==='Enter' && send()} placeholder="Reply in English..." disabled={loading} />
        <button className="btn-primary" onClick={send} disabled={loading || !input.trim()}>Send →</button>
      </div>
      <div style={{marginTop:10}}>
        <button className="btn-secondary" style={{fontSize:13}} onClick={() => setRoleId(roleId)}>↺ Restart</button>
      </div>
    </>
  )
}
