import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

// ── AI Tools ─────────────────────────────────────────────────
export const aiScene    = (scene)         => api.post('/ai/scene',     { scene })
export const aiMirror   = (text)          => api.post('/ai/mirror',    { text })
export const aiDissect  = (text)          => api.post('/ai/dissect',   { text })
export const aiRoleplay = (role, history, message) =>
  api.post('/ai/roleplay', { role, history, message })
export const aiEvolution = (early, recent) =>
  api.post('/ai/evolution', { early, recent })
export const aiWatchQuiz = (video_title, category, user_answer) =>
  api.post('/ai/watch-quiz', { video_title, category, user_answer })
export const getRoleOpener = (role) => api.get(`/ai/roleplay/opener/${role}`)

// ── Check-in ─────────────────────────────────────────────────
export const getCheckin  = (date)         => api.get(`/checkin/${date}`)
export const markTask    = (date, task)   =>
  api.post('/checkin/task', null, { params: { date_str: date, task, done: true } })

// ── Progress ─────────────────────────────────────────────────
export const getStats    = ()             => api.get('/progress/stats')
export const getSessions = ()             => api.get('/progress/sessions')

// ── Words ────────────────────────────────────────────────────
export const addWord     = (word, translation, scene) =>
  api.post('/words', { word, translation, scene })
export const getWords    = ()             => api.get('/words')

// ── Video ─────────────────────────────────────────────────────
export const recordWatch = (payload)      => api.post('/watch', payload)
