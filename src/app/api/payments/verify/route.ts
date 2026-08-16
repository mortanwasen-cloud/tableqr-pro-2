import { NextResponse, NextRequest } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { PaymentFactory } from '@/lib/payments/PaymentFactory';

const verifyPaymentSchema = z.object({
  orderId: z.string().min(1, 'Order ID is required.'),
  paymentId: z.string().min(1, 'Payment ID is required.'),
  provider: z.string().optional().default('cash'),
  signature: z.string().optional(),
  txHash: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = verifyPaymentSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({
        data: null,
        error: result.error.issues[0].message,
      }, { status: 400 });
    }

    const { orderId, paymentId, provider, signature, txHash } = result.data;

    // Check order existence
    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return NextResponse.json({
        data: null,
        error: 'Order not found.',
      }, { status: 404 });
    }

    // Delegate to the Strategy Pattern via PaymentFactory
    const gateway = PaymentFactory.getGateway(provider);
    const isValid = await gateway.verifyPayment({
      orderId,
      paymentId,
      signature,
      txHash,
    });

    if (!isValid) {
      return NextResponse.json({
        data: null,
        error: 'Payment verification failed or invalid signature.',
      }, { status: 400 });
    }

    // If order was pending, advance to confirmed upon successful payment verification
    let updatedOrder = order;
    if (order.status === 'pending') {
      updatedOrder = await prisma.order.update({
        where: { id: orderId },
        data: {
          status: 'confirmed',
          paymentMode: provider,
        },
      });
    }

    return NextResponse.json({
      data: {
        order: updatedOrder,
        verified: true,
      },
      error: null,
    });
  } catch (error: any) {
    return NextResponse.json({
      data: null,
      error: error.message || 'Internal server error during payment verification',
    }, { status: 500 });
  }
}
