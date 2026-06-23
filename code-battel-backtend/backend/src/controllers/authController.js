import * as authService from '../services/authService.js';
import { sendSuccess } from '../utils/response.js';

export const register = async (req, res, next) => {
  try {
    const { email, password, username } = req.body;
    const data = await authService.registerUser({ email, password, username });
    return sendSuccess(res, 'User registered successfully', data, 201);
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const data = await authService.loginUser({ email, password });
    return sendSuccess(res, 'Login successful', data);
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    await authService.logoutUser(token);
    return sendSuccess(res, 'Logout successful');
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const user = await authService.getUserProfile(userId);
    return sendSuccess(res, 'User profile retrieved', user);
  } catch (error) {
    next(error);
  }
};
