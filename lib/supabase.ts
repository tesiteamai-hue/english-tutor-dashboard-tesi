import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Profile = {
  id: string
  full_name: string
  email: string
  level: string
  total_lessons: number
  total_minutes: number
  streak_days: number
  last_lesson_at: string | null
}

export type Lesson = {
  id: string
  user_id: string
  lesson_date: string
  duration_minutes: number
  topic: string
  transcript: string
  raw_report: string
  google_drive_url: string
  grammar_score: number
  vocabulary_score: number
  fluency_score: number
  pronunciation_score: number
  overall_score: number
  ai_summary: string
  ai_strengths: string[]
  ai_weaknesses: string[]
}

export type Suggestion = {
  id: string
  user_id: string
  lesson_id: string
  type: 'tip' | 'exercise' | 'focus_area'
  title: string
  content: string
  difficulty: string
  skill_area: string
  is_completed: boolean
}

export type Exercise = {
  id: string
  user_id: string
  lesson_id: string
  type: 'fill_blank' | 'multiple_choice' | 'writing' | 'speaking'
  title: string
  content: Record<string, unknown>
  skill_area: string
  difficulty: string
  is_completed: boolean
  score: number | null
}
