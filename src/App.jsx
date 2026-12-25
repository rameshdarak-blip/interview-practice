import { useEffect, useState } from 'react'
import Layout from './components/Layout.jsx'
import { DEFAULT_SETTINGS, PRACTICE_QUESTIONS } from './data/sampleData.js'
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

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('home')
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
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
        setCurrentScreen('sign-in')
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut()
    }
    setUser(null)
    setPasswordRecovery(false)
    setCurrentScreen('home')
  }

  const handlePracticeAnswerChange = (questionId, text) => {
    setAnswers((prev) => ({ ...prev, [questionId]: text }))
  }

  const handleStartSession = () => {
    setQuestionIndex(0)
    setSessionQuestions([])
    setLatestFeedback(null)
    setCurrentScreen('practice')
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
    setCurrentScreen(targetScreen)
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
    setCurrentScreen('practice')
  }

  const handleNextFromFeedback = () => {
    const activeCount = sessionQuestions.length || PRACTICE_QUESTIONS.length
    if (questionIndex + 1 < activeCount) {
      setQuestionIndex((prev) => prev + 1)
      setCurrentScreen('practice')
    } else {
      setCurrentScreen('summary')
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
    setCurrentScreen('practice')
  }

  const activeQuestionId =
    sessionQuestions[questionIndex]?.id || PRACTICE_QUESTIONS[questionIndex]?.id
  const lastAnswerText =
    answers[activeQuestionId]?.trim() || tryOneAnswer.trim() || ''

  const renderScreen = () => {
    switch (currentScreen) {
      case 'home':
        return <HomeScreen onNavigate={setCurrentScreen} />
      case 'try-one':
        return (
          <TryOneScreen
            onNavigate={setCurrentScreen}
            answer={tryOneAnswer}
            onChangeAnswer={setTryOneAnswer}
          />
        )
      case 'sign-in':
        return (
          <SignInScreen
            onNavigate={setCurrentScreen}
            user={user}
            onSignOut={handleSignOut}
            passwordRecovery={passwordRecovery}
            onClearPasswordRecovery={() => setPasswordRecovery(false)}
          />
        )
      case 'dashboard':
        return (
          <DashboardScreen
            onNavigate={setCurrentScreen}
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
            onNavigate={setCurrentScreen}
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
            onNavigate={setCurrentScreen}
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
            onNavigate={setCurrentScreen}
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
            onNavigate={setCurrentScreen}
            onRestart={() => setCurrentScreen('new-session')}
            onOpenQuestion={handleOpenQuestionFromSummary}
          />
        )
      case 'settings':
        return (
          <SettingsScreen
            settings={settings}
            onChangeSettings={setSettings}
            onNavigate={setCurrentScreen}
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
        return <PrivacyScreen onNavigate={setCurrentScreen} />
      default:
        return <HomeScreen onNavigate={setCurrentScreen} />
    }
  }

  return (
    <Layout
      currentScreen={currentScreen}
      onNavigate={setCurrentScreen}
      largerText={settings.largerText}
      user={user}
      onSignOut={handleSignOut}
    >
      {renderScreen()}
    </Layout>
  )
}
