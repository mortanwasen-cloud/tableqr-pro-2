import crypto from 'crypto';
import { supabase } from './supabase';
import prisma from './prisma';

const JWT_SECRET = process.env.QR_SECRET || 'dev-fallback-secret-tableqr-pro-2024';

export function signStaffJwt(payload: { id: string; email: string; role: string }): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const exp = Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60); // 7 days expiration
  const body = Buffer.from(JSON.stringify({ ...payload, exp })).toString('base64url');
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url');

  return `${header}.${body}.${signature}`;
}

export function verifyStaffJwt(token: string): { id: string; email: string; role: string } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, body, signature] = parts;
    const expectedSig = crypto
      .createHmac('sha256', JWT_SECRET)
      .update(`${header}.${body}`)
      .digest('base64url');

    if (signature !== expectedSig) return null;

    const decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf-8'));
    if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export async function requireRole(token: string | null | undefined, allowedRoles: string[]) {
  if (!token) {
    throw new Error('Unauthorized');
  }

  // 1. Check if token is our HMAC-signed staff JWT
  const verifiedStaff = verifyStaffJwt(token);
  if (verifiedStaff) {
    const staffAccount = await prisma.staffAccount.findUnique({
      where: { email: verifiedStaff.email },
    });

    if (!staffAccount) {
      throw new Error('Unauthorized');
    }

    if (!allowedRoles.includes(staffAccount.role)) {
      throw new Error('Forbidden');
    }

    return staffAccount;
  }

  // 2. Fallback: Check if token is a Supabase Auth JWT
  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (!error && user?.email) {
      const staffAccount = await prisma.staffAccount.findUnique({
        where: { email: user.email },
      });

      if (staffAccount && allowedRoles.includes(staffAccount.role)) {
        return staffAccount;
      }
    }
  } catch (e) {
    // ignore
  }

  throw new Error('Unauthorized');
}
