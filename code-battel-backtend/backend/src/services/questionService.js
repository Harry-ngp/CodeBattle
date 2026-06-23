import { supabase } from '../config/supabase.js';

export const listQuestions = async ({ difficulty, tags }) => {
  let query = supabase.from('questions').select('id, title, difficulty, tags, created_at');

  if (difficulty) {
    query = query.eq('difficulty', difficulty);
  }

  if (tags) {
    const tagList = Array.isArray(tags) ? tags : [tags];
    query = query.contains('tags', tagList);
  }

  const { data: questions, error } = await query;
  if (error) throw error;
  return questions;
};

export const findQuestionById = async (id) => {
  const { data: question, error } = await supabase
    .from('questions')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;
  return question;
};

export const addQuestion = async (questionData) => {
  const { data: question, error } = await supabase
    .from('questions')
    .insert([questionData])
    .select()
    .single();

  if (error) throw error;
  return question;
};
