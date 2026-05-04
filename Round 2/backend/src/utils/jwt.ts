import jwt, { SignOptions } from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET as string;
const EXPIRES_IN = (process.env.JWT_EXPIRES_IN || '7d') as SignOptions['expiresIn'];

export interface JwtPayload {
  userId: string;
  email: string;
}

/** Sign a JWT containing userId + email */
export function signToken(payload: JwtPayload): string {
  if (!SECRET) throw new Error('JWT_SECRET is not configured');
  return jwt.sign(payload, SECRET, { expiresIn: EXPIRES_IN });
}

/** Verify and decode a JWT; throws on invalid / expired token */
export function verifyToken(token: string): JwtPayload {
  if (!SECRET) throw new Error('JWT_SECRET is not configured');
  return jwt.verify(token, SECRET) as JwtPayload;
}
