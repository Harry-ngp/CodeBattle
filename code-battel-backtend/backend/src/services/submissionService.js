import { supabase } from '../config/supabase.js';
import * as executionService from './executionService.js';
import { logger } from '../utils/logger.js';

export const createAndExecuteSubmission = async (userId, { questionId, matchId, sourceCode, languageId }) => {
  // 1. Create a pending submission record
  const { data: submission, error: dbError } = await supabase
    .from('submissions')
    .insert([
      {
        user_id: userId,
        question_id: questionId,
        match_id: matchId,
        source_code: sourceCode,
        language_id: languageId,
        status: 'processing',
        created_at: new Date(),
      },
    ])
    .select()
    .single();

  if (dbError) throw dbError;

  // 2. Submit to the code executor asynchronously
  executionService.executeCode({
    sourceCode,
    languageId,
    questionId,
  })
  .then(async (result) => {
    // 3. Update submission record with results
    const status = result.status === 'Accepted' ? 'success' : 'failed';
    const { error: updateError } = await supabase
      .from('submissions')
      .update({
        status,
        execution_time: result.time,
        memory: result.memory,
        compile_output: result.compile_output,
        stdout: result.stdout,
        stderr: result.stderr,
        error_message: result.error,
        completed_at: new Date(),
      })
      .eq('id', submission.id);

    if (updateError) {
      logger.error(`Error updating submission ${submission.id}:`, updateError);
    }
    
    // 4. Trigger match completion logic if successful & matchId is provided
    if (status === 'success' && matchId) {
      // Potentially declare winner, update ELO ratings etc.
      logger.info(`User ${userId} successfully completed match ${matchId}`);
    }
  })
  .catch(async (execError) => {
    logger.error(`Execution failed for submission ${submission.id}:`, execError);
    await supabase
      .from('submissions')
      .update({
        status: 'error',
        error_message: execError.message,
        completed_at: new Date(),
      })
      .eq('id', submission.id);
  });

  return submission;
};

export const getSubmissionById = async (submissionId) => {
  const { data: submission, error } = await supabase
    .from('submissions')
    .select('*')
    .eq('id', submissionId)
    .single();

  if (error) throw error;
  return submission;
};

export const getSubmissionsByMatch = async (matchId) => {
  const { data: submissions, error } = await supabase
    .from('submissions')
    .select('*, profiles(username)')
    .eq('match_id', matchId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return submissions;
};
