import { logger } from '../utils/logger.js';
import { GoogleGenAI } from '@google/genai';

// Initialize the new Gemini SDK only if API key is available.
let ai = null;
try {
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
} catch (err) {
  logger.warn('Failed to initialize GoogleGenAI:', err.message);
}

export const generateCodeFeedback = async ({ sourceCode, language, questionDescription }) => {
  logger.info('Generating AI code feedback using Gemini');
  
  if (!ai) {
    logger.warn('Gemini AI client not initialized. Returning mock AI feedback.');
    return {
      summary: 'Your code is functional but could be optimized for time complexity.',
      suggestions: ['Avoid nested loops if possible to reduce complexity from O(N^2) to O(N).'],
      timeComplexityEstimate: 'O(N^2)',
      spaceComplexityEstimate: 'O(1)',
    };
  }

  const prompt = `
You are an expert competitive programming judge. Analyze the following user's code against the problem description.
Language: ${language}
Problem Description: ${questionDescription}
User Code:
${sourceCode}

Provide your feedback strictly in JSON format matching this schema:
{
  "summary": "A 1-2 sentence summary of the code quality and correctness.",
  "suggestions": ["suggestion 1", "suggestion 2"],
  "timeComplexityEstimate": "Big-O notation",
  "spaceComplexityEstimate": "Big-O notation"
}
Output strictly valid JSON. Do not include markdown formatting like \`\`\`json.
  `;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        }
    });

    const result = JSON.parse(response.text);
    return result;
  } catch (error) {
    logger.error('Gemini API Error:', error);
    // Fallback on error
    return {
      summary: 'Error analyzing code.',
      suggestions: ['Try submitting again later.'],
      timeComplexityEstimate: 'Unknown',
      spaceComplexityEstimate: 'Unknown',
    };
  }
};

export const generateHint = async (questionId, historyOfSubmissions) => {
  logger.info(`Generating AI hint for question ${questionId}`);
  // Keep mock for now or expand if needed
  return {
    hintLevel: historyOfSubmissions ? historyOfSubmissions.length + 1 : 1,
    hint: 'Consider reviewing the problem constraints carefully.',
  };
};

