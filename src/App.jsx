import { useCallback, useEffect, useState } from 'react'
import Layout from './components/Layout.jsx'
import { DEFAULT_SETTINGS, PRACTICE_QUESTIONS, SCREENS } from './data/sampleData.js'
import { supabase } from './lib/supabase.js'
import HomeScreen from './screens/HomeScreen.jsx'
import TryOneScreen from './screens/TryOneScreen.jsx'
import SignInScreen from './screens/SignInScreen.jsx'
import DashboardScreen from './screens/DashboardScreen.jsx'
import NewSessionScreen from './screens/NewSessionScreen.jsx'
import PracticeScreen from './screens/PracticeScreen.jsx'
import FeedbackScreen from './screens/FeedbackScreen.jsx'
import SessionSummaryScreen from './screens/SessionSummaryScreen.jsx'
import SettingsScreen from './screens/SettingsScreen.jsx'
import PrivacyScreen from './screens/PrivacyScreen.jsx'

const VALID_SCREEN_IDS = new Set(SCREENS.map((s) => s.id))

function pathToScreen(pathname) {
  const clean = (pathname || '/').replace(/^\/+|\/+$/g, '')
  if (!clean) return 'home'
  return VALID_SCREEN_IDS.has(clean) ? clean : 'home'
}

function screenToPath(screenId) {
  return screenId === 'home' ? '/' : `/${screenId}`
}

function readStoredDarkMode() {
  try {
    return window.localStorage.getItem('ip_dark_mode') === 'true'
  } catch {
    return false
  }
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState(() =>
    pathToScreen(window.location.pathname),
  )
  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    darkMode: readStoredDarkMode(),
  }))
  const [tryOneAnswer, setTryOneAnswer] = useState('')
  const [sessionConfig, setSessionConfig] = useState({
    role: DEFAULT_SETTINGS.targetRole,
    type: 'mixed',
    difficulty: 'Standard',
  })
  const [questionIndex, setQuestionIndex] = useState(0)
  const [sessionQuestions, setSessionQuestions] = useState([])
  const [latestFeedback, setLatestFeedback] = useState(null)
  const [answers, setAnswers] = useState({})
  const [user, setUser] = useState(null)
  const [passwordRecovery, setPasswordRecovery] = useState(false)

  // Save dark mode preference locally on this device
  useEffect(() => {
    try {
      window.localStorage.setItem('ip_dark_mode', String(Boolean(settings.darkMode)))
    } catch {
      // ignore storage errors
    }
  }, [settings.darkMode])

  // Navigate helper that keeps the browser address bar & Back/Forward buttons in sync
  const navigate = useCallback((screenId, { replace = false } = {}) => {
    const safeId = VALID_SCREEN_IDS.has(screenId) ? screenId : 'home'
    setCurrentScreen(safeId)

    const targetPath = screenToPath(safeId)
    if (window.location.pathname !== targetPath) {
      if (replace) {
        window.history.replaceState({ screenId: safeId }, '', targetPath)
      } else {
        window.history.pushState({ screenId: safeId }, '', targetPath)
      }
    }
  }, [])

  // Handle browser Back / Forward buttons
  useEffect(() => {
    const onPopState = () => {
      setCurrentScreen(pathToScreen(window.location.pathname))
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    if (!supabase) return undefined

    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null)
      if (event === 'PASSWORD_RECOVERY') {
        setPasswordRecovery(true)
        navigate('sign-in', { replace: true })
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [navigate])

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut()
    }
    setUser(null)
    setPasswordRecovery(false)
    navigate('home')
  }

  const handlePracticeAnswerChange = (questionId, text) => {
    setAnswers((prev) => ({ ...prev, [questionId]: text }))
  }

  const handleStartSession = () => {
    setQuestionIndex(0)
    setSessionQuestions([])
    setLatestFeedback(null)
    navigate('practice')
  }

  const handleOpenSession = (sessionRow, targetScreen = 'practice') => {
    setSessionConfig((prev) => ({
      ...prev,
      sessionId: sessionRow.id,
      resumeId: sessionRow.resume_id || null,
      role: sessionRow.role,
      company: sessionRow.company || '',
      jobDescription: sessionRow.job_description || '',
    }))
    setQuestionIndex(0)
    setSessionQuestions([])
    setLatestFeedback(null)
    navigate(targetScreen)
  }

  const handleOpenQuestionFromSummary = (loadedQuestions, index) => {
    setSessionQuestions(
      loadedQuestions.map((q) => ({
        id: q.id,
        session_id: q.session_id,
        position: q.position,
        text: q.text,
        type: q.type,
        requirement: q.requirement,
      })),
    )
    setQuestionIndex(index)
    navigate('practice')
  }

  const handleNextFromFeedback = () => {
    const activeCount = sessionQuestions.length || PRACTICE_QUESTIONS.length
    if (questionIndex + 1 < activeCount) {
      setQuestionIndex((prev) => prev + 1)
      navigate('practice')
    } else {
      navigate('summary')
    }
  }

  const handleRetryCurrentQuestion = () => {
    const activeQ =
      sessionQuestions[questionIndex] || PRACTICE_QUESTIONS[questionIndex]
    if (activeQ?.id) {
      setAnswers((prev) => ({ ...prev, [activeQ.id]: '' }))
      try {
        window.localStorage.removeItem(`ip_draft_${user?.id || 'guest'}_${activeQ.id}`)
      } catch {
        // ignore storage errors
      }
    }
    navigate('practice')
  }

  const activeQuestionId =
    sessionQuestions[questionIndex]?.id || PRACTICE_QUESTIONS[questionIndex]?.id
  const lastAnswerText =
    answers[activeQuestionId]?.trim() || tryOneAnswer.trim() || ''

  const renderScreen = () => {
    switch (currentScreen) {
      case 'home':
        return <HomeScreen onNavigate={navigate} user={user} />
      case 'try-one':
        return (
          <TryOneScreen
            onNavigate={navigate}
            answer={tryOneAnswer}
            onChangeAnswer={setTryOneAnswer}
          />
        )
      case 'sign-in':
        return (
          <SignInScreen
            onNavigate={navigate}
            user={user}
            onSignOut={handleSignOut}
            passwordRecovery={passwordRecovery}
            onClearPasswordRecovery={() => setPasswordRecovery(false)}
          />
        )
      case 'dashboard':
        return (
          <DashboardScreen
            onNavigate={navigate}
            onOpenSession={handleOpenSession}
            settings={settings}
            user={user}
          />
        )
      case 'new-session':
        return (
          <NewSessionScreen
            sessionConfig={sessionConfig}
            onChangeConfig={setSessionConfig}
            onStartSession={handleStartSession}
            onNavigate={navigate}
            user={user}
          />
        )
      case 'practice':
        return (
          <PracticeScreen
            sessionConfig={sessionConfig}
            questionIndex={questionIndex}
            onChangeQuestionIndex={setQuestionIndex}
            answers={answers}
            onChangeAnswer={handlePracticeAnswerChange}
            showHintsDefault={settings.showHints}
            onNavigate={navigate}
            user={user}
            questions={sessionQuestions}
            onChangeQuestions={setSessionQuestions}
            onFeedbackReady={setLatestFeedback}
          />
        )
      case 'feedback':
        return (
          <FeedbackScreen
            lastAnswerText={lastAnswerText}
            feedback={latestFeedback}
            onUpdateFeedback={setLatestFeedback}
            onNavigate={navigate}
            onNextQuestion={handleNextFromFeedback}
            onRetryQuestion={handleRetryCurrentQuestion}
            user={user}
          />
        )
      case 'summary':
        return (
          <SessionSummaryScreen
            sessionConfig={sessionConfig}
            user={user}
            onNavigate={navigate}
            onRestart={() => navigate('new-session')}
            onOpenQuestion={handleOpenQuestionFromSummary}
          />
        )
      case 'settings':
        return (
          <SettingsScreen
            settings={settings}
            onChangeSettings={setSettings}
            onNavigate={navigate}
            user={user}
            onSignOut={handleSignOut}
            onSessionDeleted={(deletedId) => {
              if (sessionConfig.sessionId === deletedId) {
                setSessionConfig((prev) => ({ ...prev, sessionId: null, resumeId: null }))
                setSessionQuestions([])
                setLatestFeedback(null)
              }
            }}
          />
        )
      case 'privacy':
        return <PrivacyScreen onNavigate={navigate} />
      default:
        return <HomeScreen onNavigate={navigate} user={user} />
    }
  }

  return (
    <Layout
      currentScreen={currentScreen}
      onNavigate={navigate}
      largerText={settings.largerText}
      darkMode={Boolean(settings.darkMode)}
      user={user}
      onSignOut={handleSignOut}
    >
      {renderScreen()}
    </Layout>
  )
}
