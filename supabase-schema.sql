-- =============================================
-- ENGLISH TUTOR DASHBOARD - Supabase Schema
-- Incolla questo nell'SQL Editor di Supabase
-- =============================================

-- Tabella profili utente (estende auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  email TEXT,
  level TEXT DEFAULT 'Beginner', -- Beginner, Elementary, Intermediate, Upper-Intermediate, Advanced
  total_lessons INTEGER DEFAULT 0,
  total_minutes INTEGER DEFAULT 0,
  streak_days INTEGER DEFAULT 0,
  last_lesson_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabella lezioni / report
CREATE TABLE lessons (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  lesson_date TIMESTAMPTZ DEFAULT NOW(),
  duration_minutes INTEGER,
  topic TEXT,
  transcript TEXT,         -- trascritto della lezione dal GPT
  raw_report TEXT,         -- report grezzo da Make.com
  google_drive_url TEXT,   -- link al file su Google Drive
  -- Scores (0-100)
  grammar_score INTEGER,
  vocabulary_score INTEGER,
  fluency_score INTEGER,
  pronunciation_score INTEGER,
  overall_score INTEGER,
  -- AI elaboration
  ai_summary TEXT,
  ai_strengths TEXT[],
  ai_weaknesses TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabella suggerimenti AI per utente
CREATE TABLE suggestions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  lesson_id UUID REFERENCES lessons(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- 'tip', 'exercise', 'focus_area'
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  difficulty TEXT DEFAULT 'medium', -- easy, medium, hard
  skill_area TEXT, -- grammar, vocabulary, fluency, pronunciation
  is_completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabella esercizi generati
CREATE TABLE exercises (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  lesson_id UUID REFERENCES lessons(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- 'fill_blank', 'multiple_choice', 'writing', 'speaking'
  title TEXT NOT NULL,
  content JSONB NOT NULL,  -- struttura JSON dell'esercizio
  skill_area TEXT,
  difficulty TEXT DEFAULT 'medium',
  is_completed BOOLEAN DEFAULT FALSE,
  score INTEGER,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS (Row Level Security) - ogni utente vede solo i suoi dati
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users see own profile" ON profiles FOR ALL USING (auth.uid() = id);
CREATE POLICY "Users see own lessons" ON lessons FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users see own suggestions" ON suggestions FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users see own exercises" ON exercises FOR ALL USING (auth.uid() = user_id);

-- Funzione per creare profilo automaticamente al signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (new.id, new.raw_user_meta_data->>'full_name', new.email);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
