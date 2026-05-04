import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { ApiResponse } from '../types/auth';

export interface AuthRequest extends Request {
  user?: { userId: string; email: string };
}

export function authenticateToken(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    const response: ApiResponse = {
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Access token required' },
    };
    res.status(401).json(response);
    return;
  }

  try {
    const decoded = verifyToken(token);
    req.user = { userId: decoded.userId, email: decoded.email };
    next();
  } catch {
    const response: ApiResponse = {
      success: false,
      error: { code: 'INVALID_TOKEN', message: 'Invalid or expired token' },
    };
    res.status(403).json(response);
  }
}
