export type LifeArea = 'health' | 'spirituality' | 'finances' | 'work' | 'emotions' | 'hobbies' | 'custom'

export interface Area {
  id: string
  name: string
  color: string
  emoji: string
}

export interface Habit {
  id: string
  areaId: string
  title: string
  intention: string
  frequency: 'daily' | 'weekly'
  streak: number
  completedDates: string[]
  createdAt: string
  color: string
  reminderTime?: string
}

export interface Goal {
  id: string
  areaId: string
  title: string
  intention: string
  description?: string
  targetDate?: string
  completed: boolean
  createdAt: string
  progress: number
  reminderDate?: string
}

export interface TodoItem {
  id: string
  areaId: string
  text: string
  completed: boolean
  createdAt: string
  dueDate?: string
  priority: 'low' | 'medium' | 'high'
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export interface DailyNote {
  date: string
  mood: 1 | 2 | 3 | 4 | 5
  energy: 1 | 2 | 3 | 4 | 5
  notes?: string
}

export type EmotionType = 'tristeza' | 'ansiedad' | 'pereza' | 'cansancio' | string

export interface EmotionProfile {
  id: string
  name: string
  emoji: string
  color: string
  definition: string
  origin: string
  physicalSymptoms: string[]
  mentalSigns: string[]
  treatmentSteps: TreatmentStep[]
  affirmation: string
  isCustom?: boolean
  timeframe?: 'past' | 'future' | 'now' | 'any'
}

export interface TreatmentStep {
  title: string
  description: string
  emoji: string
}

export interface EmotionEntry {
  id: string
  date: string
  time: string
  emotion: string
  symptoms: string[]
  context: string
  treatment: string[]
  note?: string
  intensity: 1 | 2 | 3
}

export interface UserProfile {
  name: string
  onboarded: boolean
}
