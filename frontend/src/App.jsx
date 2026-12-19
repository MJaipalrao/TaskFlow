import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'

const API_BASE_URL = 'http://localhost:5001/api'
const TASKS_URL = `${API_BASE_URL}/tasks`
const AUTH_URL = `${API_BASE_URL}/auth`
const AUTH_TOKEN_KEY = 'taskflow-token'
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function Icon({ name, size = 18 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></>,
    list: <><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    check: <><circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/></>,
    alert: <><path d="M10.3 3.7 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 3.7a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/></>,
    moon: <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z"/>,
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    plus: <path d="M12 5v14M5 12h14"/>,
    menu: <path d="M4 6h16M4 12h16M4 18h16"/>,
    close: <path d="m6 6 12 12M18 6 6 18"/>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
    edit: <><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></>,
    trash: <><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 10v6M14 10v6"/></>,
    chevron: <path d="m9 18 6-6-6-6"/>,
    user: <><path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="8" r="4"/></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>,
    lock: <><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/></>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></>,
    eyeOff: <><path d="m3 3 18 18"/><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.5 0 10 7 10 7a15.7 15.7 0 0 1-3.1 3.9M6.2 6.2C3.5 8.1 2 12 2 12s3.5 7 10 7c1 0 1.9-.2 2.8-.5"/></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></>
  }

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

async function readResponseBody(response) {
  try {
    return await response.json()
  } catch {
    return {}
  }
}

function responseError(response, body, fallback) {
  let message = body?.error || fallback
  if (response.status === 429) {
    const retryAfter = Number(body?.retryAfterSeconds ?? response.headers.get('Retry-After'))
    if (Number.isFinite(retryAfter) && retryAfter > 0) {
      if (retryAfter < 60) {
        message += ` Please try again in ${Math.ceil(retryAfter)} seconds.`
      } else {
        const minutes = Math.ceil(retryAfter / 60)
        message += ` Please try again in about ${minutes} minute${minutes === 1 ? '' : 's'}.`
      }
    } else {
      message += ' Please wait briefly before trying again.'
    }
  }
  const error = new Error(message)
  error.status = response.status
  return error
}

function AuthScreen({
  mode,
  setMode,
  form,
  setForm,
  onSubmit,
  submitting,
  error,
  notice,
  showPassword,
  setShowPassword,
  theme,
  setTheme
}) {
  const isRegistering = mode === 'register'

  return (
    <main className="auth-shell">
      <section className="auth-hero">
        <div className="auth-brand">
          <div className="brand-mark"><span>✓</span></div>
          <span className="brand-name">TaskFlow</span>
        </div>
        <div className="auth-hero-copy">
          <span className="auth-kicker"><span /> YOUR WORK, IN FLOW</span>
          <h1>Make space for your best work.</h1>
          <p>Plan your day, stay on top of deadlines, and keep every task moving forward.</p>
        </div>
        <div className="auth-preview" aria-hidden="true">
          <div className="auth-preview-top">
            <span className="auth-preview-dot" />
            <span className="auth-preview-dot" />
            <span className="auth-preview-dot" />
            <span>Your workspace</span>
          </div>
          <div className="auth-preview-task">
            <span className="auth-preview-check"><Icon name="check" size={14} /></span>
            <span className="auth-preview-lines"><i /><i /></span>
            <span className="auth-preview-indicator" />
          </div>
          <div className="auth-preview-task">
            <span className="auth-preview-check"><Icon name="check" size={14} /></span>
            <span className="auth-preview-lines"><i /><i /></span>
            <span className="auth-preview-indicator auth-preview-indicator-muted" />
          </div>
          <div className="auth-preview-progress">
            <span className="auth-preview-progress-label" />
            <div className="auth-preview-track"><span /></div>
          </div>
        </div>
        <p className="auth-hero-foot">A calmer way to get things done.</p>
      </section>

      <section className="auth-panel">
        <div className="auth-panel-actions">
          <div className="auth-mobile-brand">
            <div className="brand-mark"><span>✓</span></div>
            <span className="brand-name">TaskFlow</span>
          </div>
          <button
            className="topbar-theme"
            type="button"
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            <Icon name={theme === 'light' ? 'moon' : 'sun'} />
          </button>
        </div>

        <div className="auth-card">
          <p className="eyebrow">{isRegistering ? 'GET STARTED' : 'WELCOME BACK'}</p>
          <h2>{isRegistering ? 'Create your account' : 'Sign in to TaskFlow'}</h2>
          <p className="auth-subtitle">
            {isRegistering ? 'A little structure goes a long way.' : 'Pick up right where you left off.'}
          </p>

          {notice && <div className="auth-notice" role="status">{notice}</div>}
          {error && <div className="auth-error" role="alert">{error}</div>}

          <form className="auth-form" onSubmit={onSubmit} noValidate>
            {isRegistering && (
              <div className="auth-field">
                <label htmlFor="auth-name">Full name</label>
                <div className="auth-input-wrap">
                  <Icon name="user" size={17} />
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    value={form.name}
                    onChange={event => setForm(current => ({ ...current, name: event.target.value }))}
                    placeholder="Your name"
                    maxLength={100}
                    disabled={submitting}
                  />
                </div>
              </div>
            )}

            <div className="auth-field">
              <label htmlFor="auth-email">Email address</label>
              <div className="auth-input-wrap">
                <Icon name="mail" size={17} />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={event => setForm(current => ({ ...current, email: event.target.value }))}
                  placeholder="you@example.com"
                  maxLength={254}
                  disabled={submitting}
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="auth-password">Password</label>
              <div className="auth-input-wrap">
                <Icon name="lock" size={17} />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isRegistering ? 'new-password' : 'current-password'}
                  value={form.password}
                  onChange={event => setForm(current => ({ ...current, password: event.target.value }))}
                  placeholder={isRegistering ? 'At least 8 characters' : 'Enter your password'}
                  disabled={submitting}
                />
                <button
                  className="password-visibility"
                  type="button"
                  onClick={() => setShowPassword(value => !value)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  disabled={submitting}
                >
                  <Icon name={showPassword ? 'eyeOff' : 'eye'} size={17} />
                </button>
              </div>
            </div>

            {isRegistering && (
              <div className="auth-field">
                <label htmlFor="auth-confirm-password">Confirm password</label>
                <div className="auth-input-wrap">
                  <Icon name="lock" size={17} />
                  <input
                    id="auth-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={form.confirmPassword}
                    onChange={event => setForm(current => ({ ...current, confirmPassword: event.target.value }))}
                    placeholder="Re-enter your password"
                    disabled={submitting}
                  />
                </div>
              </div>
            )}

            {isRegistering && <p className="auth-password-hint">Use 8-72 characters for your password.</p>}

            <button className="auth-submit" type="submit" disabled={submitting}>
              {submitting ? (
                <><span className="auth-button-spinner" /> {isRegistering ? 'Creating account...' : 'Signing in...'}</>
              ) : (
                <>{isRegistering ? 'Create account' : 'Sign in'} <Icon name="chevron" size={16} /></>
              )}
            </button>
          </form>

          <p className="auth-switch">
            {isRegistering ? 'Already have an account?' : 'New to TaskFlow?'}
            <button
              type="button"
              onClick={() => setMode(isRegistering ? 'login' : 'register')}
              disabled={submitting}
            >
              {isRegistering ? 'Sign in' : 'Create an account'}
            </button>
          </p>
        </div>

        <p className="auth-legal">Your tasks stay yours. Sign in securely to continue.</p>
      </section>
    </main>
  )
}

function getDueDateKey(dueDate) {
  if (!dueDate) return null
  if (typeof dueDate === 'string') {
    const match = dueDate.match(/^(\d{4}-\d{2}-\d{2})/)
    if (match) return match[1]
  }
  const date = new Date(dueDate)
  if (Number.isNaN(date.getTime())) return null
  return date.toISOString().slice(0, 10)
}

function getLocalTodayKey() {
  const today = new Date()
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
}

function formatDueDate(dueDate) {
  const key = getDueDateKey(dueDate)
  if (!key) return 'No due date'
  const [year, month, day] = key.split('-')
  return `${day} ${MONTHS[Number(month) - 1]} ${year}`
}

function getDueDateStatus(task) {
  if (task.completed) return 'none'
  const key = getDueDateKey(task.dueDate)
  if (!key) return 'none'
  const today = getLocalTodayKey()
  if (key < today) return 'overdue'
  if (key === today) return 'today'
  return 'upcoming'
}

function App() {
  const dashboardTopRef = useRef(null)
  const taskSectionRef = useRef(null)
  const [token, setToken] = useState(() => localStorage.getItem(AUTH_TOKEN_KEY) || '')
  const tokenRef = useRef(token)
  const sessionValidationRef = useRef(null)
  const [user, setUser] = useState(null)
  const [sessionChecking, setSessionChecking] = useState(true)
  const [authMode, setAuthMode] = useState('login')
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [authSubmitting, setAuthSubmitting] = useState(false)
  const [authError, setAuthError] = useState('')
  const [authNotice, setAuthNotice] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [tasks, setTasks] = useState([])
  const [task, setTask] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [creating, setCreating] = useState(false)
  const [updatingIds, setUpdatingIds] = useState(() => new Set())
  const [editingId, setEditingId] = useState(null)
  const [editDraft, setEditDraft] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [dueDateFilter, setDueDateFilter] = useState('all')
  const [sortBy, setSortBy] = useState('default')
  const [activeNav, setActiveNav] = useState('overview')
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [theme, setTheme] = useState(() => localStorage.getItem('taskflow-theme') || 'light')

  useEffect(() => {
    let cancelled = false
    const requestToken = tokenRef.current

    if (!requestToken) {
      setUser(null)
      setTasks([])
      setLoading(false)
      setSessionChecking(false)
      return () => { cancelled = true }
    }

    setSessionChecking(true)
    let validation = sessionValidationRef.current
    if (!validation || validation.token !== requestToken) {
      const promise = (async () => {
        const response = await authenticatedFetch(`${AUTH_URL}/me`, {}, requestToken)
        const data = await readResponseBody(response)
        if (!response.ok) throw responseError(response, data, 'Unable to verify your session')
        if (!data.user) throw new Error('Unable to verify your session')
        return data.user
      })()
      validation = { token: requestToken, promise }
      sessionValidationRef.current = validation
    }

    validation.promise.then(restoredUser => {
      if (cancelled || tokenRef.current !== requestToken) return
      setUser(restoredUser)
      void fetchTasks(requestToken)
    }).catch(err => {
      if (!cancelled && tokenRef.current === requestToken && err.status !== 401) {
        setAuthError(err.message || 'Unable to verify your session. Please try again.')
      }
    }).finally(() => {
      if (!cancelled) setSessionChecking(false)
    })

    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('taskflow-theme', theme)
  }, [theme])

  function resetUserData() {
    setTasks([])
    setTask('')
    setDueDate('')
    setPriority('Medium')
    setCreating(false)
    setUpdatingIds(new Set())
    setEditingId(null)
    setEditDraft('')
    setSearch('')
    setStatusFilter('all')
    setPriorityFilter('all')
    setDueDateFilter('all')
    setSortBy('default')
    setActiveNav('overview')
    setMobileSidebarOpen(false)
    setError('')
    setLoading(false)
  }

  function clearSession(message = '') {
    tokenRef.current = ''
    sessionValidationRef.current = null
    localStorage.removeItem(AUTH_TOKEN_KEY)
    setToken('')
    setUser(null)
    resetUserData()
    setSessionChecking(false)
    setAuthMode('login')
    setAuthForm(current => ({ ...current, password: '', confirmPassword: '' }))
    setAuthError(message)
    setAuthNotice('')
  }

  function handleUnauthorized() {
    clearSession('Your session has expired. Please sign in again.')
  }

  async function authenticatedFetch(url, options = {}, requestToken = tokenRef.current) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
    if (requestToken) headers.Authorization = `Bearer ${requestToken}`

    const response = await fetch(url, { ...options, headers })
    if (response.status === 401 && requestToken && tokenRef.current === requestToken) {
      handleUnauthorized()
    }
    return response
  }

  async function fetchTasks(requestToken = tokenRef.current) {
    if (!requestToken) {
      setTasks([])
      setLoading(false)
      return
    }

    try {
      setError('')
      setLoading(true)
      const response = await authenticatedFetch(TASKS_URL, {}, requestToken)
      const data = await readResponseBody(response)
      if (!response.ok) throw responseError(response, data, 'Failed to fetch tasks')
      if (tokenRef.current === requestToken) setTasks(data)
    } catch (err) {
      if (err.status !== 401 && tokenRef.current === requestToken) setError(err.message)
    } finally {
      if (tokenRef.current === requestToken) setLoading(false)
    }
  }

  function validateAuthForm() {
    const name = authForm.name.trim()
    const email = authForm.email.trim()
    const passwordBytes = new TextEncoder().encode(authForm.password).length
    if (authMode === 'register' && (!name || name.length > 100)) {
      return 'Enter your name (up to 100 characters).'
    }
    if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return 'Enter a valid email address.'
    }
    if (passwordBytes < 8 || passwordBytes > 72) {
      return 'Password must be between 8 and 72 bytes.'
    }
    if (authMode === 'register' && authForm.password !== authForm.confirmPassword) {
      return 'Passwords do not match.'
    }
    return ''
  }

  async function handleAuthSubmit(event) {
    event.preventDefault()
    if (authSubmitting) return

    const validationError = validateAuthForm()
    if (validationError) {
      setAuthError(validationError)
      setAuthNotice('')
      return
    }

    setAuthSubmitting(true)
    setAuthError('')
    setAuthNotice('')
    const requestBody = {
      email: authForm.email.trim().toLowerCase(),
      password: authForm.password
    }
    if (authMode === 'register') requestBody.name = authForm.name.trim()

    try {
      const response = await fetch(`${AUTH_URL}/${authMode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      })
      const data = await readResponseBody(response)
      if (!response.ok) throw responseError(response, data, 'Unable to authenticate')
      if (typeof data.token !== 'string' || !data.user) {
        throw new Error('The server returned an invalid authentication response.')
      }

      localStorage.setItem(AUTH_TOKEN_KEY, data.token)
      tokenRef.current = data.token
      sessionValidationRef.current = null
      resetUserData()
      setUser(data.user)
      setToken(data.token)
      setSessionChecking(false)
      setAuthForm({ name: '', email: authForm.email, password: '', confirmPassword: '' })
      setShowPassword(false)
      void fetchTasks(data.token)
      void fetchTasks(data.token)
    } catch (err) {
      setAuthError(err.message || 'Unable to authenticate. Please try again.')
    } finally {
      setAuthSubmitting(false)
    }
  }

  function handleLogout() {
    clearSession()
    setAuthNotice('You have been signed out.')
  }

  function changeAuthMode(nextMode) {
    setAuthMode(nextMode)
    setAuthForm(current => ({ ...current, name: '', password: '', confirmPassword: '' }))
    setAuthError('')
    setAuthNotice('')
    setShowPassword(false)
  }

  async function addTask() {
    if (!task.trim() || creating || !tokenRef.current) return
    const requestToken = tokenRef.current
    try {
      setCreating(true)
      setError('')
      const response = await authenticatedFetch(TASKS_URL, {
        method: 'POST',
        body: JSON.stringify({ name: task.trim(), priority, dueDate: dueDate || null })
      }, requestToken)
      const data = await readResponseBody(response)
      if (!response.ok) throw responseError(response, data, 'Failed to add task')
      if (tokenRef.current === requestToken) {
        setTasks(prev => [data, ...prev])
        setTask('')
        setDueDate('')
        setPriority('Medium')
      }
    } catch (err) {
      if (err.status !== 401 && tokenRef.current === requestToken) setError(err.message)
    } finally {
      if (tokenRef.current === requestToken) setCreating(false)
    }
  }

  async function deleteTask(id) {
    if (updatingIds.has(id) || !tokenRef.current) return
    const requestToken = tokenRef.current
    try {
      setError('')
      setUpdatingIds(prev => new Set(prev).add(id))
      const response = await authenticatedFetch(`${TASKS_URL}/${id}`, { method: 'DELETE' }, requestToken)
      if (!response.ok) throw responseError(response, {}, 'Failed to delete task')
      if (tokenRef.current === requestToken) {
        setTasks(prev => prev.filter(item => item._id !== id))
        if (editingId === id) setEditingId(null)
      }
    } catch (err) {
      if (err.status !== 401 && tokenRef.current === requestToken) setError(err.message)
    } finally {
      if (tokenRef.current === requestToken) {
        setUpdatingIds(prev => {
          const next = new Set(prev)
          next.delete(id)
          return next
        })
      }
    }
  }

  async function updateTask(id, patch) {
    if (updatingIds.has(id) || !tokenRef.current) return null
    const requestToken = tokenRef.current
    try {
      setError('')
      setUpdatingIds(prev => new Set(prev).add(id))
      const response = await authenticatedFetch(`${TASKS_URL}/${id}`, {
        method: 'PUT',
        body: JSON.stringify(patch)
      }, requestToken)
      const data = await readResponseBody(response)
      if (!response.ok) throw responseError(response, data, 'Failed to update task')
      if (tokenRef.current !== requestToken) return null
      setTasks(prev => prev.map(item => item._id === id ? data : item))
      return data
    } catch (err) {
      if (err.status !== 401 && tokenRef.current === requestToken) setError(err.message)
      return null
    } finally {
      if (tokenRef.current === requestToken) {
        setUpdatingIds(prev => {
          const next = new Set(prev)
          next.delete(id)
          return next
        })
      }
    }
  }

  function beginEdit(item) {
    setEditingId(item._id)
    setEditDraft(item.name)
  }

  async function saveEdit(id) {
    const name = editDraft.trim()
    if (!name) {
      setError('Task name cannot be empty')
      return
    }
    const updated = await updateTask(id, { name })
    if (updated) {
      setEditingId(null)
      setEditDraft('')
    }
  }

  function clearFilters() {
    setSearch('')
    setStatusFilter('all')
    setPriorityFilter('all')
    setDueDateFilter('all')
    setSortBy('default')
    setActiveNav('overview')
  }

  function navigate(nav) {
    setMobileSidebarOpen(false)
    setActiveNav(nav)
    setPriorityFilter('all')
    setDueDateFilter('all')
    if (nav === 'pending') {
      setStatusFilter('pending')
    } else if (nav === 'completed') {
      setStatusFilter('completed')
    } else if (nav === 'overdue') {
      setStatusFilter('pending')
      setDueDateFilter('overdue')
    } else {
      setStatusFilter('all')
    }

    const scrollTarget = nav === 'overview' ? dashboardTopRef : taskSectionRef
    scrollTarget.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function syncToolbarStatus(nextStatus) {
    setStatusFilter(nextStatus)
    if (nextStatus === 'pending') setActiveNav('pending')
    else if (nextStatus === 'completed') setActiveNav('completed')
    else if (dueDateFilter === 'overdue') setActiveNav('overdue')
    else setActiveNav('all')
  }

  function syncToolbarDueDate(nextDueDate) {
    setDueDateFilter(nextDueDate)
    if (statusFilter === 'completed') setActiveNav('completed')
    else if (nextDueDate === 'overdue') setActiveNav('overdue')
    else if (statusFilter === 'pending') setActiveNav('pending')
    else setActiveNav('all')
  }

  const today = getLocalTodayKey()
  const counters = useMemo(() => ({
    total: tasks.length,
    pending: tasks.filter(item => !item.completed).length,
    completed: tasks.filter(item => item.completed).length,
    overdue: tasks.filter(item => {
      const key = getDueDateKey(item.dueDate)
      return !item.completed && key && key < today
    }).length
  }), [tasks, today])

  const completion = counters.total === 0 ? 0 : Math.round((counters.completed / counters.total) * 100)

  const visibleTasks = useMemo(() => {
    const query = search.trim().toLowerCase()
    const filtered = tasks.filter(item => {
      if (query && !item.name.toLowerCase().includes(query)) return false
      if (statusFilter === 'pending' && item.completed) return false
      if (statusFilter === 'completed' && !item.completed) return false
      if (priorityFilter !== 'all' && (item.priority || 'Medium') !== priorityFilter) return false
      if (dueDateFilter !== 'all') {
        const key = getDueDateKey(item.dueDate)
        if (dueDateFilter === 'none') return !key
        if (!key) return false
        if (dueDateFilter === 'overdue') return !item.completed && key < today
        if (dueDateFilter === 'today') return !item.completed && key === today
        if (dueDateFilter === 'upcoming') return !item.completed && key > today
      }
      return true
    })

    if (sortBy === 'earliest' || sortBy === 'latest') {
      return [...filtered].sort((a, b) => {
        const aKey = getDueDateKey(a.dueDate)
        const bKey = getDueDateKey(b.dueDate)
        if (!aKey && !bKey) return 0
        if (!aKey) return 1
        if (!bKey) return -1
        return sortBy === 'earliest' ? aKey.localeCompare(bKey) : bKey.localeCompare(aKey)
      })
    }
    return filtered
  }, [tasks, search, statusFilter, priorityFilter, dueDateFilter, sortBy, today])

  const navItems = [
    { id: 'overview', label: 'Overview', icon: 'grid' },
    { id: 'all', label: 'All Tasks', icon: 'list' },
    { id: 'pending', label: 'Pending', icon: 'clock' },
    { id: 'completed', label: 'Completed', icon: 'check' },
    { id: 'overdue', label: 'Overdue', icon: 'alert' }
  ]

  const profileInitials = user?.name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
    .toUpperCase() || 'U'

  if (sessionChecking) {
    return (
      <main className="auth-loading">
        <div className="loading-spinner" />
        <p>Checking your session...</p>
      </main>
    )
  }

  if (!token || !user) {
    return (
      <AuthScreen
        mode={authMode}
        setMode={changeAuthMode}
        form={authForm}
        setForm={setAuthForm}
        onSubmit={handleAuthSubmit}
        submitting={authSubmitting}
        error={authError}
        notice={authNotice}
        showPassword={showPassword}
        setShowPassword={setShowPassword}
        theme={theme}
        setTheme={setTheme}
      />
    )
  }

  return (
    <div className="dashboard-shell">
      <aside className={`sidebar ${mobileSidebarOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-mark"><span>✓</span></div>
          <span className="brand-name">TaskFlow</span>
          <button className="sidebar-close" onClick={() => setMobileSidebarOpen(false)} aria-label="Close sidebar">
            <Icon name="close" />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Task navigation">
          <p className="nav-caption">Workspace</p>
          {navItems.map(item => (
            <button
              key={item.id}
              className={`nav-item ${activeNav === item.id ? 'active' : ''}`}
              onClick={() => navigate(item.id)}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
              {item.id === 'pending' && <span className="nav-count">{counters.pending}</span>}
              {item.id === 'completed' && <span className="nav-count">{counters.completed}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="theme-toggle" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label="Toggle color theme">
            <span className="theme-icon"><Icon name={theme === 'light' ? 'moon' : 'sun'} /></span>
            <span>{theme === 'light' ? 'Dark mode' : 'Light mode'}</span>
          </button>
        </div>
      </aside>

      {mobileSidebarOpen && <button className="sidebar-backdrop" onClick={() => setMobileSidebarOpen(false)} aria-label="Close sidebar" />}

      <main className="main-area" ref={dashboardTopRef}>
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileSidebarOpen(true)} aria-label="Open sidebar">
            <Icon name="menu" />
          </button>
          <div>
            <p className="eyebrow">Workspace</p>
            <h1>Task dashboard</h1>
          </div>
          <div className="topbar-actions">
            <button className="topbar-theme" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
              <Icon name={theme === 'light' ? 'moon' : 'sun'} />
            </button>
            <div className="user-profile">
              <span className="user-avatar" aria-hidden="true">{profileInitials}</span>
              <span className="user-details">
                <strong>{user.name}</strong>
                <span>{user.email}</span>
              </span>
            </div>
            <button className="logout-button" onClick={handleLogout}>
              <Icon name="logout" size={16} />
              <span>Log out</span>
            </button>
          </div>
        </header>

        <div className="dashboard-content">
          {error && (
            <div className="error-banner" role="alert">
              <span>{error}</span>
              <button onClick={fetchTasks}>Retry</button>
            </div>
          )}

          <section className="stats-grid" aria-label="Task statistics">
            <article className="stat-card">
              <div className="stat-icon stat-blue"><Icon name="list" /></div>
              <div><p>Total Tasks</p><strong>{counters.total}</strong></div>
            </article>
            <article className="stat-card">
              <div className="stat-icon stat-amber"><Icon name="clock" /></div>
              <div><p>Pending</p><strong>{counters.pending}</strong></div>
            </article>
            <article className="stat-card">
              <div className="stat-icon stat-green"><Icon name="check" /></div>
              <div><p>Completed</p><strong>{counters.completed}</strong></div>
            </article>
            <article className="stat-card">
              <div className="stat-icon stat-red"><Icon name="alert" /></div>
              <div><p>Overdue</p><strong>{counters.overdue}</strong></div>
            </article>
          </section>

          <section className="progress-card">
            <div className="progress-copy">
              <div>
                <p>Overall progress</p>
                <strong>{completion}% complete</strong>
              </div>
              <span>{counters.completed} of {counters.total} tasks</span>
            </div>
            <div className="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={completion}>
              <div className="progress-fill" style={{ width: `${completion}%` }} />
            </div>
          </section>

          <section className="creation-card">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Quick add</p>
                <h2>Create a task</h2>
              </div>
            </div>
            <div className="creation-form">
              <label className="create-name">
                <span>Task name</span>
                <input
                  value={task}
                  onChange={e => setTask(e.target.value)}
                  placeholder="What needs to be done?"
                  maxLength={200}
                  disabled={creating || loading}
                  onKeyDown={e => { if (e.key === 'Enter') addTask() }}
                />
              </label>
              <label>
                <span>Priority</span>
                <select value={priority} onChange={e => setPriority(e.target.value)} disabled={creating || loading}>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </label>
              <label>
                <span>Due date <em>Optional</em></span>
                <input
                  type="date"
                  value={dueDate}
                  onChange={e => setDueDate(e.target.value)}
                  disabled={creating || loading}
                />
              </label>
              <button className="create-button" onClick={addTask} disabled={creating || loading || !task.trim()}>
                <Icon name="plus" />
                {creating ? 'Adding...' : 'Add task'}
              </button>
            </div>
          </section>

          <section className="tasks-section" ref={taskSectionRef}>
            <div className="section-heading tasks-heading">
              <div>
                <p className="eyebrow">Your work</p>
                <h2>Tasks <span>{visibleTasks.length}</span></h2>
              </div>
            </div>

            <div className="toolbar">
              <label className="search-box">
                <Icon name="search" />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks..." aria-label="Search tasks" />
              </label>
              <select value={statusFilter} onChange={e => syncToolbarStatus(e.target.value)} aria-label="Filter by status">
                <option value="all">All statuses</option>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
              </select>
              <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)} aria-label="Filter by priority">
                <option value="all">All priorities</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
              <select value={dueDateFilter} onChange={e => syncToolbarDueDate(e.target.value)} aria-label="Filter by due date">
                <option value="all">All due dates</option>
                <option value="overdue">Overdue</option>
                <option value="today">Due today</option>
                <option value="upcoming">Upcoming</option>
                <option value="none">No due date</option>
              </select>
              <select value={sortBy} onChange={e => setSortBy(e.target.value)} aria-label="Sort tasks">
                <option value="default">Default sort</option>
                <option value="earliest">Earliest due date</option>
                <option value="latest">Latest due date</option>
              </select>
              <button className="clear-button" onClick={clearFilters}>Clear filters</button>
            </div>

            {loading ? (
              <div className="empty-state"><div className="loading-spinner" /><p>Loading tasks...</p></div>
            ) : visibleTasks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon"><Icon name="check" size={24} /></div>
                <h3>No tasks found</h3>
                <p>Try changing your filters or create a new task.</p>
              </div>
            ) : (
              <div className="task-list">
                {visibleTasks.map(item => {
                  const dueStatus = getDueDateStatus(item)
                  const taskPriority = item.priority || 'Medium'
                  const isUpdating = updatingIds.has(item._id)
                  return (
                    <article className={`task-card due-${dueStatus}`} key={item._id}>
                      <button
                        className={`completion-button ${item.completed ? 'checked' : ''}`}
                        onClick={() => updateTask(item._id, { completed: !item.completed })}
                        disabled={isUpdating}
                        aria-label={item.completed ? 'Mark task pending' : 'Mark task complete'}
                      >
                        {item.completed && <Icon name="check" size={14} />}
                      </button>

                      <div className="task-main">
                        {editingId === item._id ? (
                          <input
                            className="edit-input"
                            value={editDraft}
                            maxLength={200}
                            onChange={e => setEditDraft(e.target.value)}
                            disabled={isUpdating}
                            onKeyDown={e => {
                              if (e.key === 'Enter') saveEdit(item._id)
                              if (e.key === 'Escape') { setEditingId(null); setEditDraft('') }
                            }}
                          />
                        ) : (
                          <h3 className={item.completed ? 'completed' : ''}>{item.name}</h3>
                        )}
                        <div className="task-meta">
                          <span className={`priority-badge priority-${taskPriority.toLowerCase()}`}>{taskPriority}</span>
                          <span className={`due-meta due-${dueStatus}`}>
                            <Icon name="calendar" size={14} />
                            {formatDueDate(item.dueDate)}
                          </span>
                        </div>
                      </div>

                      <div className="task-controls">
                        <input
                          className="task-due-date"
                          type="date"
                          value={getDueDateKey(item.dueDate) || ''}
                          onChange={e => updateTask(item._id, { dueDate: e.target.value || null })}
                          disabled={isUpdating}
                          aria-label={`Due date for ${item.name}`}
                        />
                        {item.dueDate && (
                          <button className="remove-date" onClick={() => updateTask(item._id, { dueDate: null })} disabled={isUpdating}>
                            Remove date
                          </button>
                        )}
                      </div>

                      <div className="task-actions">
                        {editingId === item._id ? (
                          <>
                            <button className="btn-save" onClick={() => saveEdit(item._id)} disabled={isUpdating || !editDraft.trim()}>
                              {isUpdating ? 'Saving...' : 'Save'}
                            </button>
                            <button className="btn-cancel" onClick={() => { setEditingId(null); setEditDraft('') }} disabled={isUpdating}>Cancel</button>
                          </>
                        ) : (
                          <button className="btn-edit" onClick={() => beginEdit(item)} disabled={isUpdating}>
                            <Icon name="edit" size={15} /> Edit
                          </button>
                        )}
                        <select
                          className={`priority-select priority-${taskPriority.toLowerCase()}`}
                          value={taskPriority}
                          onChange={e => updateTask(item._id, { priority: e.target.value })}
                          disabled={isUpdating}
                          aria-label={`Priority for ${item.name}`}
                        >
                          <option value="Low">Low</option>
                          <option value="Medium">Medium</option>
                          <option value="High">High</option>
                        </select>
                        <button className="btn-delete" onClick={() => deleteTask(item._id)} disabled={isUpdating || creating}>
                          <Icon name="trash" size={15} /> Delete
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}

export default App
