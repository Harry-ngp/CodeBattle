import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { supabase } from '../config/supabase.js';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export const registerUser = async ({ email, password, username }) => {
  // 1. Sign up user via Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
  });

  if (authError) throw authError;
  if (!authData.user) throw new Error('Registration failed: User not created');

  // 2. Create profile in database
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .insert([
      {
        id: authData.user.id,
        username,
        email,
        rating: 1000, // starting Elo rating
      },
    ])
    .select()
    .single();

  if (profileError) throw profileError;

  // 3. Generate internal JWT and refresh token
  const token = jwt.sign({ id: profile.id, email: profile.email }, JWT_SECRET, {
    expiresIn: '1h',
  });
  const refreshToken = jwt.sign({ id: profile.id, email: profile.email }, JWT_SECRET, {
    expiresIn: '30d',
  });

  return { user: profile, token, refreshToken };
};

export const loginUser = async ({ email, password }) => {
  // 1. Sign in via Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError) throw authError;

  // 2. Fetch user profile
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', authData.user.id)
    .single();

  if (profileError) throw profileError;

  // 3. Generate token and refresh token
  const token = jwt.sign({ id: profile.id, email: profile.email }, JWT_SECRET, {
    expiresIn: '1h',
  });
  const refreshToken = jwt.sign({ id: profile.id, email: profile.email }, JWT_SECRET, {
    expiresIn: '30d',
  });

  return { user: profile, token, refreshToken };
};

export const logoutUser = async (token) => {
  // Add token invalidation / blacklist logic in Redis if needed.
  // For now, we sign out of Supabase
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
  return true;
};

export const getUserProfile = async (userId) => {
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) throw error;
  return profile;
};
