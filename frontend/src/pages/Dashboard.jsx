import { useState, useEffect } from 'react'
import { getCheckin, markTask, getStats } from '../api/client'

const TASKS = [
  { key:'scene',    icon:'🎯', name:'Scene Vocab',     time:'5 min', nav:'scene'    },
  { key:'mirror',   icon:'🪞', name:'Speaking Mirror', time:'5 min', nav:'mirror'   },
  { key:'dissect',  icon:'📰', name:'News Dissect',    time:'5 min', nav:'dissect'  },
  { key:'roleplay', icon:'🎭', name:'Roleplay',        time:'5 min', nav:'roleplay' },
  { key:'watch',    icon:'🌐', name:'Resources',       time:'5 min', nav:'watch'    },
]

export default function Dashboard({ today, onNavigate }) {
  const [checkin, setCheckin] = useState({})
  const [stats,   setStats]   = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getCheckin(today), getStats()])
      .then(([c, s]) => { setCheckin(c.data); setStats(s.data) })
      .finally(() => setLoading(false))
  }, [today])

  const toggleTask = async (task, nav) => {
    const key = `${task}_done`
    const nowDone = !checkin[key]
    setCheckin(prev => ({ ...prev, [key]: nowDone }))
    await markTask(today, task)
    const s = await getStats()
    setStats(s.data)
    if (nowDone && nav) onNavigate(nav)
  }

  const doneCount = TASKS.filter(t => checkin[`${t.key}_done`]).length
  const allDone   = doneCount === TASKS.length

  if (loading) return (
    <div className="spinner">
      <div className="spinner-dot"/><div className="spinner-dot"/><div className="spinner-dot"/>
      Loading...
    </div>
  )

  return (
    <>
      <div className="page-header">
        <div className="page-title">
          Today's <span className="accent">Plan</span>
          {allDone && <span style={{marginLeft:12, fontSize:18, color:'var(--green)'}}>✓ All done!</span>}
        </div>
        <div className="page-desc">
          {doneCount}/{TASKS.length} tasks complete
          {allDone ? ' · Great work today! 🎉' : ' · Tap a task to open it, then mark it done.'}
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-num">{stats.streak}</div>
            <div className="stat-label">Day Streak 🔥</div>
          </div>
          <div className="stat-card">
            <div className="stat-num">{stats.total_words}</div>
            <div className="stat-label">Words Saved</div>
          </div>
          <div className="stat-card">
            <div className="stat-num">{stats.total_sessions}</div>
            <div className="stat-label">AI Sessions</div>
          </div>
          <div className="stat-card">
            <div className="stat-num">{stats.total_days}</div>
            <div className="stat-label">Total Days</div>
          </div>
        </div>
      )}

      {/* Tasks */}
      <div className="task-list">
        {TASKS.map(t => {
          const done = !!checkin[`${t.key}_done`]
          return (
            <div key={t.key} className={`task-item ${done ? 'done' : ''}`} onClick={() => toggleTask(t.key, t.nav)}>
              <div className="task-check">{done ? '✓' : ''}</div>
              <span style={{fontSize:18}}>{t.icon}</span>
              <span className="task-name">{t.name}</span>
              <span className="task-time">{t.time}</span>
            </div>
          )
        })}
      </div>

      {/* Calendar */}
      {stats?.calendar && (
        <div className="cal-wrap">
          <div className="cal-label">30-Day History</div>
          <div className="cal-strip">
            {stats.calendar.map(d => (
              <div key={d.date} className={`cal-day${d.done?' done':''}${d.date===today?' today':''}`} title={d.date} />
            ))}
          </div>
        </div>
      )}

      {/* Notes */}
      <div className="evo-label" style={{marginBottom:6}}>Today's note</div>
      <textarea
        className="bbc-textarea" rows={2}
        placeholder="A new word, a correction, a thought..."
        value={checkin.notes || ''}
        onChange={e => setCheckin(prev => ({...prev, notes: e.target.value}))}
      />
    </>
  )
}
