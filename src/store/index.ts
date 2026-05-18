import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Area, Habit, Goal, TodoItem, ChatMessage, DailyNote, UserProfile, EmotionEntry, EmotionProfile } from '../types'

export const DEFAULT_AREAS: Area[] = [
  { id: 'health',       name: 'Salud',          color: '#FF6B6B', emoji: '💪' },
  { id: 'spirituality', name: 'Espiritualidad',  color: '#A78BFA', emoji: '🙏' },
  { id: 'finances',     name: 'Finanzas',        color: '#34D399', emoji: '💰' },
  { id: 'work',         name: 'Trabajo',         color: '#60A5FA', emoji: '💼' },
  { id: 'emotions',     name: 'Emociones',       color: '#F472B6', emoji: '💛' },
  { id: 'hobbies',      name: 'Hobbies',         color: '#FB923C', emoji: '🎨' },
]

export const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36)
export const todayISO = () => new Date().toISOString().split('T')[0]

interface Store {
  profile: UserProfile
  areas: Area[]
  habits: Habit[]
  goals: Goal[]
  todos: TodoItem[]
  chat: ChatMessage[]
  notes: DailyNote[]
  emotions: EmotionEntry[]
  customEmotions: EmotionProfile[]

  setProfile: (p: Partial<UserProfile>) => void

  addArea: (a: Area) => void
  removeArea: (id: string) => void

  addHabit: (h: Habit) => void
  deleteHabit: (id: string) => void
  toggleHabit: (id: string) => void

  addGoal: (g: Goal) => void
  updateGoal: (id: string, u: Partial<Goal>) => void
  deleteGoal: (id: string) => void

  addTodo: (t: TodoItem) => void
  toggleTodo: (id: string) => void
  deleteTodo: (id: string) => void
  updateTodo: (id: string, u: Partial<TodoItem>) => void

  addMessage: (m: ChatMessage) => void
  clearChat: () => void

  saveNote: (n: DailyNote) => void

  addEmotion: (e: EmotionEntry) => void
  deleteEmotion: (id: string) => void

  addCustomEmotion: (e: EmotionProfile) => void
  updateCustomEmotion: (id: string, u: Partial<EmotionProfile>) => void
  deleteCustomEmotion: (id: string) => void

  exportData: () => string
  importData: (json: string) => boolean
}

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      profile: { name: '', onboarded: false },
      areas: DEFAULT_AREAS,
      habits: [],
      goals: [],
      todos: [],
      chat: [],
      notes: [],
      emotions: [],
      customEmotions: [],

      setProfile: (p) => set((s) => ({ profile: { ...s.profile, ...p } })),

      addArea: (a) => set((s) => ({ areas: [...s.areas, a] })),
      removeArea: (id) => set((s) => ({ areas: s.areas.filter((a) => a.id !== id) })),

      addHabit: (h) => set((s) => ({ habits: [...s.habits, h] })),
      deleteHabit: (id) => set((s) => ({ habits: s.habits.filter((h) => h.id !== id) })),
      toggleHabit: (id) => set((s) => ({
        habits: s.habits.map((h) => {
          if (h.id !== id) return h
          const today = todayISO()
          const done = h.completedDates.includes(today)
          const completedDates = done
            ? h.completedDates.filter((d) => d !== today)
            : [...h.completedDates, today]
          let streak = 0
          const d = new Date()
          while (completedDates.includes(d.toISOString().split('T')[0])) {
            streak++
            d.setDate(d.getDate() - 1)
          }
          return { ...h, completedDates, streak }
        }),
      })),

      addGoal: (g) => set((s) => ({ goals: [...s.goals, g] })),
      updateGoal: (id, u) => set((s) => ({ goals: s.goals.map((g) => g.id === id ? { ...g, ...u } : g) })),
      deleteGoal: (id) => set((s) => ({ goals: s.goals.filter((g) => g.id !== id) })),

      addTodo: (t) => set((s) => ({ todos: [...s.todos, t] })),
      toggleTodo: (id) => set((s) => ({ todos: s.todos.map((t) => t.id === id ? { ...t, completed: !t.completed } : t) })),
      deleteTodo: (id) => set((s) => ({ todos: s.todos.filter((t) => t.id !== id) })),
      updateTodo: (id, u) => set((s) => ({ todos: s.todos.map((t) => t.id === id ? { ...t, ...u } : t) })),

      addMessage: (m) => set((s) => ({ chat: [...s.chat, m] })),
      clearChat: () => set({ chat: [] }),

      saveNote: (n) => set((s) => {
        const idx = s.notes.findIndex((x) => x.date === n.date)
        if (idx >= 0) { const notes = [...s.notes]; notes[idx] = n; return { notes } }
        return { notes: [...s.notes, n] }
      }),

      addEmotion: (e) => set((s) => ({ emotions: [e, ...s.emotions] })),
      deleteEmotion: (id) => set((s) => ({ emotions: s.emotions.filter((e) => e.id !== id) })),

      addCustomEmotion: (e) => set((s) => ({ customEmotions: [...s.customEmotions, e] })),
      updateCustomEmotion: (id, u) => set((s) => ({ customEmotions: s.customEmotions.map((e) => e.id === id ? { ...e, ...u } : e) })),
      deleteCustomEmotion: (id) => set((s) => ({ customEmotions: s.customEmotions.filter((e) => e.id !== id) })),

      exportData: () => {
        const { profile, areas, habits, goals, todos, notes, emotions, customEmotions } = get()
        return JSON.stringify({ profile, areas, habits, goals, todos, notes, emotions, customEmotions, exportedAt: new Date().toISOString() }, null, 2)
      },

      importData: (json) => {
        try {
          const d = JSON.parse(json)
          set({
            profile: d.profile ?? get().profile,
            areas: d.areas ?? get().areas,
            habits: d.habits ?? [],
            goals: d.goals ?? [],
            todos: d.todos ?? [],
            notes: d.notes ?? [],
            emotions: d.emotions ?? [],
            customEmotions: d.customEmotions ?? [],
          })
          return true
        } catch { return false }
      },
    }),
    { name: 'proyecto-ani-v1' }   // ← clave fija: datos persisten entre ediciones de código
  )
)
