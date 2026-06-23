-- Supabase Database Schema for CodeBattle

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

---------------------------------------------------------
-- 1. PROFILES TABLE (linked to Supabase auth.users)
---------------------------------------------------------
CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    email TEXT,
    rating INTEGER DEFAULT 1000 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Public profiles are viewable by everyone" 
ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Users can update their own profile" 
ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Trigger to automatically create profile on sign up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, username, email, rating)
    VALUES (
        new.id,
        COALESCE(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
        new.email,
        1000
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


---------------------------------------------------------
-- 2. QUESTIONS TABLE
---------------------------------------------------------
CREATE TABLE public.questions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')) NOT NULL,
    tags TEXT[] DEFAULT '{}'::TEXT[],
    test_cases JSONB DEFAULT '[]'::JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Questions are viewable by authenticated users" 
ON public.questions FOR SELECT TO authenticated USING (true);


---------------------------------------------------------
-- 3. MATCHES TABLE
---------------------------------------------------------
CREATE TABLE public.matches (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    creator_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL NOT NULL,
    opponent_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    status TEXT CHECK (status IN ('pending', 'active', 'completed', 'cancelled')) DEFAULT 'pending' NOT NULL,
    difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')) NOT NULL,
    mode TEXT DEFAULT '1v1' NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Matches are viewable by authenticated users" 
ON public.matches FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can create a match" 
ON public.matches FOR INSERT TO authenticated WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Players can update their matches" 
ON public.matches FOR UPDATE TO authenticated 
USING (auth.uid() = creator_id OR auth.uid() = opponent_id);


---------------------------------------------------------
-- 4. SUBMISSIONS TABLE
---------------------------------------------------------
CREATE TABLE public.submissions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    question_id UUID REFERENCES public.questions(id) ON DELETE CASCADE NOT NULL,
    match_id UUID REFERENCES public.matches(id) ON DELETE SET NULL,
    source_code TEXT NOT NULL,
    language_id INTEGER NOT NULL,
    status TEXT NOT NULL,
    execution_time NUMERIC, -- in seconds
    memory INTEGER, -- in KB
    compile_output TEXT,
    stdout TEXT,
    stderr TEXT,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Submissions are viewable by match participants or owner" 
ON public.submissions FOR SELECT TO authenticated USING (
    auth.uid() = user_id OR 
    (match_id IS NOT NULL AND EXISTS (
        SELECT 1 FROM public.matches 
        WHERE matches.id = submissions.match_id AND (matches.creator_id = auth.uid() OR matches.opponent_id = auth.uid())
    ))
);

CREATE POLICY "Users can create their own submissions" 
ON public.submissions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);


---------------------------------------------------------
-- 5. MESSAGES TABLE
---------------------------------------------------------
CREATE TABLE public.messages (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    room_id TEXT NOT NULL,
    sender_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Messages are viewable by authenticated users" 
ON public.messages FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can send messages as themselves" 
ON public.messages FOR INSERT TO authenticated WITH CHECK (auth.uid() = sender_id);
