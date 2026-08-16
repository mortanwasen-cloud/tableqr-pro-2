import { NextResponse, NextRequest } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { validateCustomerSession } from '@/lib/qr-auth';

const submitSurveySchema = z.object({
  orderId: z.string().min(1, 'Order ID is required.'),
  surveyId: z.string().optional(),
  responses: z.array(
    z.object({
      questionId: z.string().min(1),
      rating: z.number().int().min(1).max(5).optional(),
      answerText: z.string().optional(),
    })
  ).min(1, 'At least one survey question must be answered.'),
  dishRatings: z.array(
    z.object({
      menuItemId: z.string().min(1),
      score: z.number().int().min(1).max(5),
      comment: z.string().optional(),
    })
  ).optional().default([]),
});

export async function POST(request: NextRequest) {
  try {
    const session = await validateCustomerSession();
    const body = await request.json();
    const result = submitSurveySchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({
        data: null,
        error: result.error.issues[0].message,
      }, { status: 400 });
    }

    const { orderId, surveyId, responses, dishRatings } = result.data;

    // Verify order exists
    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return NextResponse.json({
        data: null,
        error: 'Order not found.',
      }, { status: 404 });
    }

    // Record survey responses and dish ratings in a transaction with upsert
    await prisma.$transaction(async (tx) => {
      for (const resp of responses) {
        await tx.surveyResponse.upsert({
          where: {
            orderId_questionId: {
              orderId,
              questionId: resp.questionId,
            }
          },
          update: {
            rating: resp.rating || null,
            answerText: resp.answerText || null,
          },
          create: {
            orderId,
            surveyId: surveyId || null,
            questionId: resp.questionId,
            rating: resp.rating || null,
            answerText: resp.answerText || null,
          },
        });
      }

      for (const dr of dishRatings) {
        await tx.rating.create({
          data: {
            menuItemId: dr.menuItemId,
            userId: session.user.id,
            score: dr.score,
            comment: dr.comment || null,
          },
        });
      }
    });

    // Check if a voucher already exists for this order, or generate a fresh one
    let voucher = await prisma.voucher.findFirst({
      where: { orderId },
    });

    if (!voucher) {
      const randomSuffix = Math.random().toString(36).substring(2, 7).toUpperCase();
      const voucherCode = `BISTRO15-${randomSuffix}`;

      voucher = await prisma.voucher.create({
        data: {
          code: voucherCode,
          discountPct: 15,
          orderId,
          isUsed: false,
        }
      });
    }

    return NextResponse.json({
      data: {
        discountCode: voucher.code,
        discountPercent: voucher.discountPct,
        message: 'Thank you for your valuable feedback! Here is your exclusive 15% discount code for your next order.',
      },
      error: null,
    }, { status: 201 });
  } catch (error: any) {
    const isAuthError = error.message?.includes('Unauthorized');
    return NextResponse.json({
      data: null,
      error: error.message || 'Internal server error while submitting survey',
    }, { status: isAuthError ? 401 : 500 });
  }
}
