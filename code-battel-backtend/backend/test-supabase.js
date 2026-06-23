import { supabase } from './src/config/supabase.js';
import { listQuestions } from './src/services/questionService.js';

async function test() {
  try {
    console.log('Testing Supabase Connection...');
    const { data: questions, error } = await supabase.from('questions').select('*');
    if (error) {
      console.error('Error fetching questions directly:', error.message);
      process.exit(1);
    }
    console.log(`Found ${questions?.length} questions in the table.`);
    
    if (questions?.length > 0) {
      console.log('First Question Title:', questions[0].title);
      console.log('Difficulty:', questions[0].difficulty);
      console.log('Constraints:', questions[0].constraints);
    }

    console.log('\nTesting listQuestions from questionService...');
    const result = await listQuestions({ difficulty: 'medium' });
    console.log(`listQuestions({ difficulty: 'medium' }) returned ${result?.length} questions.`);

    process.exit(0);
  } catch (err) {
    console.error('Test failed with exception:', err);
    process.exit(1);
  }
}

test();
