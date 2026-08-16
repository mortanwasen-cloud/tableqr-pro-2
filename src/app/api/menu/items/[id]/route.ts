import { NextResponse, NextRequest } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { requireRole } from '@/lib/auth';
import { cookies } from 'next/headers';
import Decimal from 'decimal.js';

const paramsSchema = z.object({
  id: z.string().min(1, 'Invalid item ID format.'),
});

const patchItemSchema = z.object({
  isAvailable: z.boolean().optional(),
  name: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  price: z.number().positive().or(z.string().regex(/^\d+(\.\d{1,2})?$/)).optional(),
  stockQuantity: z.number().int().min(0, 'Stock cannot be negative.').optional(),
  categoryId: z.string().min(1).optional(),
  allergens: z.array(z.string()).optional(),
  photoUrl: z.string().url().optional().nullable().or(z.literal('')),
  sortOrder: z.number().int().optional(),
  variants: z.array(z.object({
    id: z.string().optional(),
    name: z.string().min(1),
    extraPrice: z.number().nonnegative().optional().default(0),
    isAvailable: z.boolean().optional().default(true),
  })).optional(),
});

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params;
    const result = paramsSchema.safeParse(params);

    if (!result.success) {
      return NextResponse.json({
        data: null,
        error: result.error.issues[0].message,
      }, { status: 400 });
    }

    const { id } = result.data;

    const item = await prisma.menuItem.findUnique({
      where: { id },
      include: {
        variants: true,
        category: true,
      },
    });

    if (!item) {
      return NextResponse.json({
        data: null,
        error: 'Menu item not found.',
      }, { status: 404 });
    }

    return NextResponse.json({
      data: item,
      error: null,
    });
  } catch (error: any) {
    return NextResponse.json({
      data: null,
      error: error.message || 'Internal server error',
    }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params;
    const paramsResult = paramsSchema.safeParse(params);

    if (!paramsResult.success) {
      return NextResponse.json({
        data: null,
        error: paramsResult.error.issues[0].message,
      }, { status: 400 });
    }

    const { id: itemId } = paramsResult.data;
    const body = await request.json();
    const result = patchItemSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({
        data: null,
        error: result.error.issues[0].message,
      }, { status: 400 });
    }

    const cookieStore = await cookies();
    const staffSession = cookieStore.get('supabase-session');

    // Field-level role enforcement:
    // If ONLY isAvailable or stockQuantity is provided, both staff and owner can modify stock/status.
    // If details like price/name/category are modified, owner role is required.
    const keys = Object.keys(body);
    const isOnlyStockOrAvailability = keys.every(k => k === 'isAvailable' || k === 'stockQuantity');

    if (isOnlyStockOrAvailability) {
      await requireRole(staffSession?.value, ['owner', 'staff']);
    } else {
      await requireRole(staffSession?.value, ['owner']);
    }

    const existingItem = await prisma.menuItem.findUnique({
      where: { id: itemId },
    });

    if (!existingItem) {
      return NextResponse.json({
        data: null,
        error: 'Menu item not found.',
      }, { status: 404 });
    }

    const updateData: any = {};
    if (result.data.isAvailable !== undefined) updateData.isAvailable = result.data.isAvailable;
    if (result.data.stockQuantity !== undefined) {
      updateData.stockQuantity = result.data.stockQuantity;
      if (result.data.stockQuantity === 0) {
        updateData.isAvailable = false;
      } else if (result.data.isAvailable === undefined && !existingItem.isAvailable && result.data.stockQuantity > 0) {
        updateData.isAvailable = true;
      }
    }
    if (result.data.name !== undefined) updateData.name = result.data.name;
    if (result.data.description !== undefined) updateData.description = result.data.description;
    if (result.data.categoryId !== undefined) updateData.categoryId = result.data.categoryId;
    if (result.data.allergens !== undefined) updateData.allergens = result.data.allergens;
    if (result.data.photoUrl !== undefined) updateData.photoUrl = result.data.photoUrl || null;
    if (result.data.sortOrder !== undefined) updateData.sortOrder = result.data.sortOrder;
    if (result.data.price !== undefined) {
      updateData.price = new Decimal(result.data.price.toString()).toString();
    }

    const updatedItem = await prisma.$transaction(async (tx) => {
      if (result.data.variants !== undefined) {
        await tx.itemVariant.deleteMany({
          where: { menuItemId: itemId },
        });

        if (result.data.variants.length > 0) {
          await tx.itemVariant.createMany({
            data: result.data.variants.map((v) => ({
              menuItemId: itemId,
              name: v.name,
              extraPrice: new Decimal(v.extraPrice).toString(),
              isAvailable: v.isAvailable ?? true,
            })),
          });
        }
      }

      return tx.menuItem.update({
        where: { id: itemId },
        data: updateData,
        include: {
          variants: true,
          category: true,
        },
      });
    });

    return NextResponse.json({
      data: updatedItem,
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

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies();
    const staffSession = cookieStore.get('supabase-session');
    await requireRole(staffSession?.value, ['owner']);

    const params = await context.params;
    const result = paramsSchema.safeParse(params);

    if (!result.success) {
      return NextResponse.json({
        data: null,
        error: result.error.issues[0].message,
      }, { status: 400 });
    }

    const { id: itemId } = result.data;

    const existing = await prisma.menuItem.findUnique({
      where: { id: itemId },
    });

    if (!existing) {
      return NextResponse.json({
        data: null,
        error: 'Menu item not found.',
      }, { status: 404 });
    }

    await prisma.menuItem.delete({
      where: { id: itemId },
    });

    return NextResponse.json({
      data: { id: itemId, deleted: true },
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
