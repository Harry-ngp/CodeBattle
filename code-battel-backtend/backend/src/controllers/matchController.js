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

    let playerAiFeedback = null;
    let opponentAiFeedback = null;

    if (playerSubmission && match.question) {
      playerAiFeedback = await aiService.generateCodeFeedback({
        sourceCode: playerSubmission.source_code,
        language: playerSubmission.language_id,
        questionDescription: match.question.description
      });
    }

    if (opponentSubmission && match.question) {
      opponentAiFeedback = await aiService.generateCodeFeedback({
        sourceCode: opponentSubmission.source_code,
        language: opponentSubmission.language_id,
        questionDescription: match.question.description
      });
    }

    const data = {
      matchId,
      playerScore: playerSubmission?.status === 'success' ? 1250 : 0,
      opponentScore: opponentSubmission?.status === 'success' ? 980 : 0,
      winner: match.creator_id,
      playerAiFeedback,
      opponentAiFeedback,
      playerTimeComplexity: playerAiFeedback?.timeComplexityEstimate || 'Unknown',
      opponentTimeComplexity: opponentAiFeedback?.timeComplexityEstimate || 'Unknown',
      eloDelta: { player: 25, opponent: -25 },
    };

    return sendSuccess(res, 'Match analytics retrieved', data);
  } catch (error) {
    next(error);
  }
};

