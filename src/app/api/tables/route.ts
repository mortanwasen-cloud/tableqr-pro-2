import { NextResponse, NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireRole } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('supabase-session');
    await requireRole(sessionCookie?.value, ['owner', 'staff']);

    const tables = await prisma.restaurantTable.findMany({
      orderBy: { tableNum: 'asc' },
    });

    return NextResponse.json({
      data: tables,
      error: null,
    });
  } catch (error: any) {
    if (error.message === 'Unauthorized' || error.message === 'Forbidden') {
      return NextResponse.json({
        data: null,
        error: error.message,
      }, { status: error.message === 'Unauthorized' ? 401 : 403 });
    }

    return NextResponse.json({
      data: null,
      error: error.message || 'Internal server error',
    }, { status: 500 });
  }
}
