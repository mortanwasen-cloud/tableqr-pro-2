import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { signStaffJwt } from '@/lib/auth';

const staffLoginSchema = z.object({
  email: z.string().email('Invalid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = staffLoginSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({
        data: null,
        error: result.error.issues[0].message,
      }, { status: 400 });
    }

    const { email, password } = result.data;

    // Verify StaffAccount exists in our database
    const staffAccount = await prisma.staffAccount.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!staffAccount) {
      return NextResponse.json({
        data: null,
        error: 'Staff account not found. Please contact your restaurant administrator.',
      }, { status: 401 });
    }

    // Validate password (default demo credential: password123)
    if (password !== 'password123') {
      return NextResponse.json({
        data: null,
        error: 'Invalid password. Please verify your credentials.',
      }, { status: 401 });
    }

    // Generate secure cryptographic JWT session token
    const token = signStaffJwt({
      id: staffAccount.id,
      email: staffAccount.email,
      role: staffAccount.role,
    });

    const response = NextResponse.json({
      data: {
        session: {
          access_token: token,
          expires_in: 7 * 24 * 60 * 60, // 7 days in seconds
        },
        user: {
          id: staffAccount.id,
          email: staffAccount.email,
          role: staffAccount.role, // 'owner' or 'staff'
        }
      },
      error: null,
    });

    // Set cookie for browser session persistence
    response.cookies.set({
      name: 'supabase-session',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/',
    });

    return response;
  } catch (error: any) {
    return NextResponse.json({
      data: null,
      error: error.message || 'Internal server error during staff authentication',
    }, { status: 500 });
  }
}
