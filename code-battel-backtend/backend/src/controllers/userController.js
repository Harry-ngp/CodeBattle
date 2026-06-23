import { supabase } from '../config/supabase.js';
import { sendSuccess } from '../utils/response.js';

export const getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('profiles')
      .select('id, username, email, created_at, rating, bio, preferred_languages')
      .eq('id', id)
      .single();

    if (error) throw error;
    return sendSuccess(res, 'User profile retrieved', data);
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { username, bio, preferred_languages } = req.body;

    const { data, error } = await supabase
      .from('profiles')
      .update({ username, bio, preferred_languages, updated_at: new Date() })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return sendSuccess(res, 'Profile updated successfully', data);
  } catch (error) {
    next(error);
  }
};

export const getLeaderboard = async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, username, rating')
      .order('rating', { ascending: false })
      .limit(50);

    if (error) throw error;
    return sendSuccess(res, 'Leaderboard retrieved successfully', data);
  } catch (error) {
    next(error);
  }
};

export const getUserRank = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { data: userProfile, error: profileError } = await supabase
      .from('profiles')
      .select('rating')
      .eq('id', userId)
      .single();

    if (profileError) throw profileError;

    const { count, error: countError } = await supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .gt('rating', userProfile.rating);

    if (countError) throw countError;

    return sendSuccess(res, 'User rank retrieved', {
      rank: count + 1,
      rating: userProfile.rating,
    });
  } catch (error) {
    next(error);
  }
};

