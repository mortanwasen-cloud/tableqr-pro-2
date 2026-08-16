import { NextResponse, NextRequest } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { requireRole } from '@/lib/auth';
import { cookies } from 'next/headers';
import Decimal from 'decimal.js';

const querySchema = z.object({
  category_id: z.string().optional(),
  include_unavailable: z.enum(['true', 'false']).optional().default('false')
});

const createItemSchema = z.object({
  name: z.string().min(1, 'Item name is required.'),
  description: z.string().optional(),
  categoryId: z.string().min(1, 'Category is required.'),
  price: z.number().positive('Price must be greater than 0.').or(z.string().regex(/^\d+(\.\d{1,2})?$/, 'Invalid price format.')),
  stockQuantity: z.number().int().min(0, 'Stock quantity cannot be negative.').optional().default(50),
  photoUrl: z.string().url('Invalid photo URL').optional().or(z.literal('')),
  allergens: z.array(z.string()).optional().default([]),
  isAvailable: z.boolean().optional().default(true),
  sortOrder: z.number().int().optional().default(0),
  variants: z.array(z.object({
    name: z.string().min(1, 'Variant name is required.'),
    extraPrice: z.number().nonnegative('Extra price must be non-negative.').optional().default(0),
    isAvailable: z.boolean().optional().default(true),
  })).optional().default([]),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const result = querySchema.safeParse(Object.fromEntries(searchParams));

    if (!result.success) {
      return NextResponse.json({
        data: null,
        error: result.error.issues[0].message,
      }, { status: 400 });
    }

    const { category_id, include_unavailable } = result.data;

    const whereClause: any = {};

    if (include_unavailable !== 'true') {
      whereClause.isAvailable = true;
    }

    if (category_id) {
      whereClause.categoryId = category_id;
    }

    const items = await prisma.menuItem.findMany({
      where: whereClause,
      include: {
        variants: true,
        category: true,
      },
      orderBy: {
        sortOrder: 'asc',
      },
    });

    return NextResponse.json({
      data: items,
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
    const result = createItemSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({
        data: null,
        error: result.error.issues[0].message,
      }, { status: 400 });
    }

    const { name, description, categoryId, price, stockQuantity, photoUrl, allergens, isAvailable, sortOrder, variants } = result.data;

    // Verify category exists
    const categoryExists = await prisma.category.findUnique({
      where: { id: categoryId }
    });

    if (!categoryExists) {
      return NextResponse.json({
        data: null,
        error: 'Specified category does not exist.',
      }, { status: 400 });
    }

    const decimalPrice = new Decimal(price.toString());

    const newItem = await prisma.menuItem.create({
      data: {
        name,
        description: description || null,
        categoryId,
        price: decimalPrice.toString(),
        stockQuantity: stockQuantity ?? 50,
        photoUrl: photoUrl || null,
        allergens,
        isAvailable: stockQuantity > 0 ? (isAvailable ?? true) : false,
        sortOrder,
        variants: {
          create: variants.map((v) => ({
            name: v.name,
            extraPrice: new Decimal(v.extraPrice).toString(),
            isAvailable: v.isAvailable ?? true,
          })),
        },
      },
      include: {
        variants: true,
        category: true,
      },
    });

    return NextResponse.json({
      data: newItem,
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
