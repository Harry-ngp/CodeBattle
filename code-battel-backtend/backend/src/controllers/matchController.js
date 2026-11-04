import * as matchService from '../services/matchService.js';
import { sendSuccess } from '../utils/response.js';

export const createMatch = async (req, res, next) => {
  try {
    const creatorId = req.user.id;
    const { difficulty, mode, maxPlayers } = req.body;
    const match = await matchService.createNewMatch(creatorId, { difficulty, mode, maxPlayers });
    return sendSuccess(res, 'Match created successfully', match, 201);
  } catch (error) {
    next(error);
  }
};

export const joinMatchByCode = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { inviteCode } = req.body;
    if (!inviteCode) return res.status(400).json({ success: false, message: 'Invite code is required' });
    const match = await matchService.joinMatchByCode(userId, inviteCode);
    return sendSuccess(res, 'Joined match successfully via code', match);
  } catch (error) {
    next(error);
  }
};

export const joinMatch = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { matchId } = req.params;
    const match = await matchService.joinExistingMatch(userId, matchId);
    return sendSuccess(res, 'Joined match successfully', match);
  } catch (error) {
    next(error);
  }
};

export const getMatchDetails = async (req, res, next) => {
  try {
    const { matchId } = req.params;
    const match = await matchService.getMatchById(matchId);
    return sendSuccess(res, 'Match details retrieved', match);
  } catch (error) {
    next(error);
  }
};

export const getMatchHistory = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const history = await matchService.getUserMatchHistory(userId);
    return sendSuccess(res, 'Match history retrieved', history);
  } catch (error) {
    next(error);
  }
};

import * as aiService from '../services/aiService.js';
import * as submissionService from '../services/submissionService.js';

import redis from '../config/redis.js';

export const getMatchAnalytics = async (req, res, next) => {
  try {
    const { matchId } = req.params;
    const userId = req.user.id;
    const match = await matchService.getMatchById(matchId);

    // Fetch submissions for this match
    const submissions = await submissionService.getSubmissionsByMatch(matchId);
    
    // Find player's latest submission
    const playerSubmission = submissions.find(s => s.user_id === userId);
    // Find opponent's latest submission
    const opponentSubmission = submissions.find(s => s.user_id !== userId);

    let playerCode = playerSubmission?.source_code;
    if (!playerCode) {
      playerCode = await redis.get(`match:${matchId}:code:${userId}`) || '';
    }

    let opponentId = match.creator_id === userId ? match.opponent_id : match.creator_id;
    let opponentCode = opponentSubmission?.source_code;
    if (!opponentCode && opponentId) {
      opponentCode = await redis.get(`match:${matchId}:code:${opponentId}`) || '';
    }

    let playerAiFeedback = null;
    let opponentAiFeedback = null;

    if (playerCode && match.question) {
      playerAiFeedback = await aiService.generateCodeFeedback({
        sourceCode: playerCode,
        language: playerSubmission?.language_id || 'typescript',
        questionDescription: match.question.description
      });
    }

    if (opponentCode && match.question) {
      opponentAiFeedback = await aiService.generateCodeFeedback({
        sourceCode: opponentCode,
        language: opponentSubmission?.language_id || 'typescript',
        questionDescription: match.question.description
      });
    }

    // Determine winner based on submissions: whoever has status === 'success'
    let winnerId = null;
    if (playerSubmission?.status === 'success' && opponentSubmission?.status === 'success') {
      winnerId = new Date(playerSubmission.completed_at || playerSubmission.created_at) < new Date(opponentSubmission.completed_at || opponentSubmission.created_at)
        ? userId
        : opponentId;
    } else if (playerSubmission?.status === 'success') {
      winnerId = userId;
    } else if (opponentSubmission?.status === 'success') {
      winnerId = opponentId;
    }

    const data = {
      matchId,
      playerScore: playerSubmission?.status === 'success' ? 1250 : 0,
      opponentScore: opponentSubmission?.status === 'success' ? 980 : 0,
      winner: winnerId,
      playerCode: playerCode || '',
      opponentCode: opponentCode || '',
      playerLanguage: playerSubmission?.language_id || 'typescript',
      opponentLanguage: opponentSubmission?.language_id || 'typescript',
      playerStatus: playerSubmission?.status || 'no_submission',
      opponentStatus: opponentSubmission?.status || 'no_submission',
      playerAiFeedback,
      opponentAiFeedback,
      playerTimeComplexity: playerAiFeedback?.timeComplexityEstimate || 'Unknown',
      opponentTimeComplexity: opponentAiFeedback?.timeComplexityEstimate || 'Unknown',
      eloDelta: winnerId === userId ? { player: 25, opponent: -25 } : winnerId === opponentId ? { player: -25, opponent: 25 } : { player: 0, opponent: 0 },
    };

    return sendSuccess(res, 'Match analytics retrieved', data);
  } catch (error) {
    next(error);
  }
};

