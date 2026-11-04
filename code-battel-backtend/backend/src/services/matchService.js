import { supabase } from '../config/supabase.js';
import { listQuestions } from './questionService.js';
import crypto from 'crypto';

const generateInviteCode = () => {
  return crypto.randomBytes(3).toString('hex').toUpperCase(); // 6 chars
};

export const createNewMatch = async (creatorId, { difficulty, mode, maxPlayers }) => {
  const inviteCode = generateInviteCode();
  const max = parseInt(maxPlayers) || 2;
  const targetDifficulty = difficulty || 'medium';
  
  // Pick a random question
  const questions = await listQuestions({ difficulty: targetDifficulty });
  let questionId = null;
  if (questions && questions.length > 0) {
    const randomIndex = Math.floor(Math.random() * questions.length);
    questionId = questions[randomIndex].id;
  }
  
  const { data: match, error } = await supabase
    .from('matches')
    .insert([
      {
        creator_id: creatorId,
        difficulty: targetDifficulty,
        mode: mode || '1v1',
        status: 'pending',
        invite_code: inviteCode,
        max_players: max,
        participant_ids: [creatorId],
        question_id: questionId,
        created_at: new Date(),
      },
    ])
    .select()
    .single();

  if (error) throw error;
  return match;
};

export const joinMatchByCode = async (userId, inviteCode) => {
  const { data: match, error: fetchError } = await supabase
    .from('matches')
    .select('*')
    .eq('invite_code', inviteCode.toUpperCase())
    .single();

  if (fetchError || !match) throw new Error('Invalid invite code or match not found');
  if (match.status === 'completed' || match.status === 'cancelled') throw new Error('Match is no longer active');

  let participants = match.participant_ids || [];
  
  if (participants.includes(userId)) {
     return match; // already joined
  }

  if (participants.length >= match.max_players) {
     throw new Error('Match is full');
  }

  participants.push(userId);
  const isFull = participants.length >= match.max_players;

  const { data: updatedMatch, error: updateError } = await supabase
    .from('matches')
    .update({
      participant_ids: participants,
      opponent_id: participants.length === 2 ? userId : match.opponent_id, // keep backwards compatibility for 1v1
      status: isFull ? 'active' : 'pending',
      started_at: isFull && !match.started_at ? new Date() : match.started_at,
    })
    .eq('id', match.id)
    .select()
    .single();

  if (updateError) throw updateError;
  return updatedMatch;
};

export const joinExistingMatch = async (userId, matchId) => {
  const { data: match, error: fetchError } = await supabase
    .from('matches')
    .select('*')
    .eq('id', matchId)
    .single();

  if (fetchError) throw fetchError;
  if (!match) throw new Error('Match not found');

  let participants = match.participant_ids || [];
  if (participants.includes(userId)) return match;

  if (participants.length >= match.max_players) throw new Error('Match is full');
  
  participants.push(userId);
  const isFull = participants.length >= match.max_players;

  const { data: updatedMatch, error: updateError } = await supabase
    .from('matches')
    .update({
      participant_ids: participants,
      opponent_id: participants.length === 2 ? userId : match.opponent_id,
      status: isFull ? 'active' : 'pending',
      started_at: isFull && !match.started_at ? new Date() : match.started_at,
    })
    .eq('id', matchId)
    .select()
    .single();

  if (updateError) throw updateError;
  return updatedMatch;
};

export const getMatchById = async (matchId) => {
  const { data: match, error } = await supabase
    .from('matches')
    .select('*, creator:profiles!creator_id(username), opponent:profiles!opponent_id(username), question:questions(*)')
    .eq('id', matchId)
    .single();

  if (error) throw error;

  if (match && !match.question && match.question_id) {
    const { data: q } = await supabase
      .from('questions')
      .select('*')
      .eq('id', match.question_id)
      .single();
    if (q) {
      match.question = q;
    }
  }

  return match;
};

export const getUserMatchHistory = async (userId) => {
  const { data: history, error } = await supabase
    .from('matches')
    .select('*')
    .contains('participant_ids', [userId])
    .order('created_at', { ascending: false });

  if (error) {
    // fallback if participants is empty or error
    const { data: historyFallback, error: fallbackError } = await supabase
      .from('matches')
      .select('*')
      .or(`creator_id.eq.${userId},opponent_id.eq.${userId}`)
      .order('created_at', { ascending: false });
    if (fallbackError) throw fallbackError;
    return historyFallback;
  }
  return history;
};
