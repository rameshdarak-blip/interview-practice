export const SCREENS = [
  { id: 'home', label: 'Home', group: 'Start' },
  { id: 'try-one', label: 'Try one question', group: 'Start' },
  { id: 'sign-in', label: 'Sign in', group: 'Start' },
  { id: 'dashboard', label: 'Dashboard', group: 'Workspace' },
  { id: 'new-session', label: 'New session', group: 'Workspace' },
  { id: 'practice', label: 'Practice room', group: 'Workspace' },
  { id: 'feedback', label: 'Feedback', group: 'Workspace' },
  { id: 'summary', label: 'Session summary', group: 'Workspace' },
  { id: 'settings', label: 'Settings', group: 'Account' },
  { id: 'privacy', label: 'Privacy', group: 'Account' },
]

export const TRY_ONE_QUESTION = {
  id: 'q-try-1',
  category: 'Behavioral',
  difficulty: 'Friendly',
  prompt: 'Tell me about a time you solved a tricky problem with limited information.',
  hint: 'Try using Situation → Action → Result. Aim for 3–5 clear sentences.',
  sampleAnswer:
    'In my last project, a customer launch was blocked because the supplier timeline changed overnight. I gathered the team, listed the two deliverables we could complete immediately, and sent the customer a clear updated schedule. We launched the core pieces on time and delivered the rest three days later.',
}

export const ROLE_OPTIONS = [
  'Product Manager',
  'Customer Support Lead',
  'Operations Coordinator',
  'Software Engineer',
  'Marketing Specialist',
  'General / Any Role',
]

export const TYPE_OPTIONS = [
  { id: 'behavioral', label: 'Behavioral', description: 'Stories about past teamwork and problem-solving' },
  { id: 'situational', label: 'Situational', description: 'How you would handle realistic workplace scenarios' },
  { id: 'mixed', label: 'Mixed Warm-up', description: 'A balanced blend of common interview questions' },
]

export const DIFFICULTY_OPTIONS = ['Gentle', 'Standard', 'Challenge']

export const PRACTICE_QUESTIONS = [
  {
    id: 'q-1',
    category: 'Behavioral',
    timeSuggested: '2 min',
    prompt: 'Tell me about a time you had to prioritize two urgent tasks at the same time.',
    hint: 'Explain how you decided what came first and how you communicated with others.',
  },
  {
    id: 'q-2',
    category: 'Communication',
    timeSuggested: '2 min',
    prompt: 'Describe a moment when you explained a complicated idea in a simple way.',
    hint: 'Focus on who your audience was and how you checked that they understood.',
  },
  {
    id: 'q-3',
    category: 'Growth',
    timeSuggested: '90 sec',
    prompt: 'What is one piece of feedback you received that genuinely changed how you work?',
    hint: 'Share the feedback, the action you took, and the difference it made.',
  },
]

export const SAMPLE_FEEDBACK = {
  score: 8,
  maxScore: 10,
  label: 'Strong answer',
  summary:
    'Your answer is clear, well-structured, and easy to follow. Adding one concrete result at the end will make it even more memorable.',
  strengths: [
    'Clear beginning that sets the context quickly',
    'Shows calm decision-making and ownership',
    'Friendly, confident tone without rambling',
  ],
  improvements: [
    'Include a specific outcome (for example, time saved or positive feedback)',
    'Keep the opening background to one short sentence',
  ],
  tip: 'When wrapping up an answer, pause for a second after stating your final result.',
}

export const SAMPLE_RECENT_SESSIONS = [
  {
    id: 's-1',
    title: 'Product Manager Warm-up',
    type: 'Mixed Warm-up',
    date: 'Sample · 2 days ago',
    questions: 3,
    score: '8.3 / 10',
    status: 'Completed',
  },
  {
    id: 's-2',
    title: 'Behavioral Stories',
    type: 'Behavioral',
    date: 'Sample · 5 days ago',
    questions: 3,
    score: '7.6 / 10',
    status: 'Completed',
  },
  {
    id: 's-3',
    title: 'Customer Situations',
    type: 'Situational',
    date: 'Sample · Last week',
    questions: 2,
    score: '8.0 / 10',
    status: 'Completed',
  },
]

export const SAMPLE_SUMMARY_ITEMS = [
  {
    id: 'sum-1',
    question: 'Prioritizing two urgent tasks',
    score: '8 / 10',
    note: 'Great structure and clear communication with teammates.',
  },
  {
    id: 'sum-2',
    question: 'Explaining a complicated idea simply',
    score: '9 / 10',
    note: 'Simple everyday analogy made the explanation easy to follow.',
  },
  {
    id: 'sum-3',
    question: 'Acting on constructive feedback',
    score: '8 / 10',
    note: 'Honest reflection; add one measurable result next time.',
  },
]

export const DEFAULT_SETTINGS = {
  displayName: 'Alex (Sample)',
  targetRole: 'Product Manager',
  sessionLength: '3 questions',
  showHints: true,
  dailyReminder: false,
  largerText: false,
  darkMode: false,
}
