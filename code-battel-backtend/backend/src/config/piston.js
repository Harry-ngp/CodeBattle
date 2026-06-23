import dotenv from 'dotenv';

dotenv.config();

export const pistonConfig = {
  apiUrl: process.env.PISTON_API_URL || 'https://emkc.org/api/v2/piston',
  headers: {
    'Content-Type': 'application/json',
  },
};
