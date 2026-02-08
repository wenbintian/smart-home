import { createClient } from '@supabase/supabase-js';

// 用户需要替换为自己的 Supabase 项目信息
// 1. 访问 https://supabase.com 注册账号
// 2. 创建新项目
// 3. 在 Project Settings > API 中获取 URL 和 anon key
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// 检查是否已配置 Supabase
export const isSupabaseConfigured = () => {
  return SUPABASE_URL !== 'https://your-project.supabase.co' && 
         SUPABASE_ANON_KEY !== 'your-anon-key';
};

// 数据库表结构说明：
// 
// 1. items 表：
//    - id: uuid (primary key)
//    - user_id: uuid (foreign key to auth.users)
//    - name: text
//    - location: text
//    - category: text
//    - photo: text (optional)
//    - notes: text (optional)
//    - created_at: timestamp
//    - updated_at: timestamp
//
// 2. profiles 表（可选，扩展用户信息）：
//    - id: uuid (primary key, references auth.users)
//    - username: text
//    - avatar_url: text (optional)
//    - created_at: timestamp
//
// SQL 创建语句（在 Supabase SQL Editor 中执行）：
/*
-- 创建 items 表
CREATE TABLE items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  category TEXT NOT NULL,
  photo TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 启用 RLS (Row Level Security)
ALTER TABLE items ENABLE ROW LEVEL SECURITY;

-- 创建策略：用户只能访问自己的数据
CREATE POLICY "Users can only access their own items" ON items
  FOR ALL USING (auth.uid() = user_id);

-- 创建 profiles 表
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 启用 RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- 创建策略
CREATE POLICY "Users can only access their own profile" ON profiles
  FOR ALL USING (auth.uid() = id);

-- 创建触发器：用户注册时自动创建 profile
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'username');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
*/
