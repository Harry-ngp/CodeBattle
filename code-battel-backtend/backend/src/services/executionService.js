import { pistonConfig } from '../config/piston.js';
import { logger } from '../utils/logger.js';

// Map frontend languages to Piston API language and version
const getPistonLanguage = (langString) => {
  if (!langString) return { language: 'javascript', version: '*' };
  
  const lang = langString.toString().toLowerCase();
  
  if (lang.includes('python')) return { language: 'python', version: '*' };
  if (lang.includes('typescript') || lang === 'ts') return { language: 'typescript', version: '*' };
  if (lang.includes('java') && !lang.includes('javascript')) return { language: 'java', version: '*' };
  if (lang.includes('c++') || lang === 'cpp') return { language: 'c++', version: '*' };
  if (lang.includes('c#') || lang === 'csharp') return { language: 'csharp', version: '*' };
  
  // Default to javascript
  return { language: 'javascript', version: '*' };
};

export const executeCode = async ({ sourceCode, languageId, code, language, questionId }) => {
  // Accommodate both { sourceCode, languageId } and { code, language } from frontend
  const actualCode = sourceCode || code;
  const actualLang = languageId || language || 'javascript';

  logger.info(`Sending code execution request to Piston. Language: ${actualLang}`);

  const { language: pistonLang, version: pistonVersion } = getPistonLanguage(actualLang);

  try {
    const response = await fetch(`${pistonConfig.apiUrl}/execute`, {
      method: 'POST',
      headers: pistonConfig.headers,
      body: JSON.stringify({
        language: pistonLang,
        version: pistonVersion,
        files: [
          {
            content: actualCode,
          },
        ],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Error from Piston API');
    }

    const output = data.run?.output || '';
    const stderr = data.run?.stderr || null;
    const compileOutput = data.compile?.output || null;

    // Check if there are compilation errors or runtime errors
    let status = 'Accepted';
    if (data.compile && data.compile.code !== 0) {
      status = 'Compile Error';
    } else if (data.run && data.run.code !== 0) {
      status = 'Runtime Error';
    }

    return {
      status,
      time: 0.1, // Piston doesn't easily return execution time in the standard response, mock for now
      memory: 2048,
      compile_output: compileOutput,
      stdout: output,
      stderr: stderr,
    };
  } catch (error) {
    logger.error('Piston API execution error:', error);
    return {
      status: 'Server Error',
      time: 0,
      memory: 0,
      compile_output: null,
      stdout: null,
      stderr: error.message,
    };
  }
};
