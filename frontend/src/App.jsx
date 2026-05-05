import { useState, useEffect } from 'react'
import dayjs from 'dayjs'
import Dashboard from './pages/Dashboard'
import Scene     from './pages/Scene'
import Mirror    from './pages/Mirror'
import Dissect   from './pages/Dissect'
import Roleplay  from './pages/Roleplay'
import Watch     from './pages/Watch'
import Growth    from './pages/Growth'
import { getStats } from './api/client'

const TABS = [
  { id:'dashboard', label:'Today',    icon:'📋' },
  { id:'scene',     label:'Scene',    icon:'🎯' },
  { id:'mirror',    label:'Mirror',   icon:'🪞' },
  { id:'dissect',   label:'Dissect',  icon:'📰' },
  { id:'roleplay',  label:'Roleplay', icon:'🎭' },
  { id:'watch',     label:'Resources',icon:'🌐' },
  { id:'growth',    label:'Growth',   icon:'📈' },
]

export default function App() {
  const [active, setActive] = useState('dashboard')
  const [streak, setStreak] = useState(0)
  const today = dayjs().format('YYYY-MM-DD')

  useEffect(() => {
    getStats().then(({ data }) => setStreak(data.streak)).catch(() => {})
  }, [active])

  const renderPage = () => {
    switch(active) {
      case 'dashboard': return <Dashboard today={today} onNavigate={setActive} />
      case 'scene':     return <Scene     today={today} />
      case 'mirror':    return <Mirror    today={today} />
      case 'dissect':   return <Dissect   today={today} />
      case 'roleplay':  return <Roleplay  today={today} />
      case 'watch':     return <Watch     today={today} />
      case 'growth':    return <Growth />
      default:          return null
    }
  }

  return (
    <div className="shell">
      {/* Top bar */}
      <div className="topbar">
        <div className="bbc-blocks">
          <div className="bbc-block">E</div>
          <div className="bbc-block">N</div>
          <div className="bbc-block">G</div>
        </div>
        <div>
          <div className="topbar-title">English Lab</div>
          <div className="topbar-sub">Sheng's Personal Notebook</div>
        </div>
        <div className="topbar-right">
          {streak > 0 && (
            <div className="streak-pill">🔥 {streak} day streak</div>
          )}
        </div>
      </div>

      {/* Nav */}
      <nav className="nav">
        {TABS.map(t => (
          <button
            key={t.id}
            className={`nav-btn ${active === t.id ? 'active' : ''}`}
            onClick={() => setActive(t.id)}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </nav>

      {/* Page */}
      <div className="page-content" key={active}>
        {renderPage()}
      </div>
    </div>
  )
}
