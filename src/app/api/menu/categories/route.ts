import { NextResponse, NextRequest } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { requireRole } from '@/lib/auth';
import { cookies } from 'next/headers';

const createCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required.'),
  sortOrder: z.number().int().optional().default(0),
});

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        sortOrder: 'asc', // Maps to the spec's display_order
      },
      include: {
        items: {
          include: {
            variants: true,
          },
        },
      },
    });

    return NextResponse.json({
      data: categories,
      error: null,
    });
  } catch (error: any) {
    return NextResponse.json({
      data: null,
      error: error.message || 'Internal server error',
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const staffSession = cookieStore.get('supabase-session');
    await requireRole(staffSession?.value, ['owner']);

    const body = await request.json();
    const result = createCategorySchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({
        data: null,
        error: result.error.issues[0].message,
      }, { status: 400 });
    }

    const { name, sortOrder } = result.data;

    const newCategory = await prisma.category.create({
      data: {
        name,
        sortOrder,
        isActive: true,
      },
    });

    return NextResponse.json({
      data: newCategory,
      error: null,
    }, { status: 201 });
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
