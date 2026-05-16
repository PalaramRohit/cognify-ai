-- Cognify AI - Supabase Schema Initialization
-- Run this in the Supabase SQL Editor

-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    name TEXT,
    email TEXT,
    major TEXT,
    learning_goal TEXT,
    level INTEGER DEFAULT 1,
    xp INTEGER DEFAULT 0,
    understanding INTEGER DEFAULT 0,
    retention_rate INTEGER DEFAULT 0,
    learning_streak INTEGER DEFAULT 0,
    last_active TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- 2. Sessions Table
CREATE TABLE IF NOT EXISTS public.sessions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    topic TEXT NOT NULL,
    subject TEXT,
    state TEXT DEFAULT 'normal',
    mode TEXT DEFAULT 'concept',
    difficulty TEXT DEFAULT 'normal',
    questions_attempted INTEGER DEFAULT 0,
    questions_correct INTEGER DEFAULT 0,
    accuracy FLOAT DEFAULT 0,
    avg_response_time INTEGER DEFAULT 0,
    focus_score INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    ended_at TIMESTAMPTZ
);

-- 3. Questions (Logs) Table
CREATE TABLE IF NOT EXISTS public.questions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    session_id UUID REFERENCES public.sessions(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    topic TEXT,
    difficulty TEXT,
    mode TEXT,
    question_text TEXT,
    user_answer TEXT,
    is_correct BOOLEAN,
    response_time INTEGER,
    explanation_given TEXT,
    adaptation_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Progress Table
CREATE TABLE IF NOT EXISTS public.progress (
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    topic TEXT NOT NULL,
    last_studied TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (user_id, topic)
);

-- 5. Add missing columns to profiles if table already exists
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='profiles' AND column_name='learning_goal') THEN
        ALTER TABLE public.profiles ADD COLUMN learning_goal TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='profiles' AND column_name='major') THEN
        ALTER TABLE public.profiles ADD COLUMN major TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='profiles' AND column_name='understanding') THEN
        ALTER TABLE public.profiles ADD COLUMN understanding INTEGER DEFAULT 0;
    END IF;
END $$;
