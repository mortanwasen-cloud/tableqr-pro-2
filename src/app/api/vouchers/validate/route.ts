import { NextResponse, NextRequest } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';

const validateVoucherSchema = z.object({
  code: z.string().min(1, 'Voucher code is required.').trim(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = validateVoucherSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({
        data: null,
        error: result.error.issues[0].message,
      }, { status: 400 });
    }

    const { code } = result.data;

    const voucher = await prisma.voucher.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!voucher) {
      return NextResponse.json({
        data: null,
        error: 'Invalid voucher code. Please check and try again.',
      }, { status: 404 });
    }

    if (voucher.isUsed) {
      return NextResponse.json({
        data: null,
        error: 'This voucher has already been redeemed and cannot be used again.',
      }, { status: 400 });
    }

    return NextResponse.json({
      data: {
        code: voucher.code,
        discountPct: voucher.discountPct,
        message: `${voucher.discountPct}% discount applied successfully!`,
      },
      error: null,
    }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({
      data: null,
      error: error.message || 'Failed to validate voucher code.',
    }, { status: 500 });
  }
}
