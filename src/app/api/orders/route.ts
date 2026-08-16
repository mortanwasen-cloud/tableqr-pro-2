import { NextResponse, NextRequest } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { validateCustomerSession } from '@/lib/qr-auth';
import { requireRole } from '@/lib/auth';
import { cookies } from 'next/headers';
import { PaymentFactory } from '@/lib/payments/PaymentFactory';
import Decimal from 'decimal.js';

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const staffSession = cookieStore.get('supabase-session');
    await requireRole(staffSession?.value, ['owner', 'staff']);

    const orders = await prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        table: true,
        items: {
          include: {
            menuItem: true,
            variant: true,
          },
        },
      },
    });

    return NextResponse.json({
      data: orders,
      error: null,
    });
  } catch (error: any) {
    if (error.message === 'Unauthorized' || error.message === 'Forbidden') {
      return NextResponse.json(
        { data: null, error: error.message },
        { status: error.message === 'Unauthorized' ? 401 : 403 }
      );
    }
    return NextResponse.json(
      { data: null, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

const createOrderSchema = z.object({
  paymentMode: z.enum(['card', 'upi', 'cash', 'sepolia']),
  specialNotes: z.string().optional(),
  voucherCode: z.string().optional(),
  items: z.array(z.object({
    menuItemId: z.string().min(1, 'Invalid item ID.'),
    variantId: z.string().optional(),
    quantity: z.number().int().positive('Quantity must be positive.'),
    notes: z.string().optional()
  })).min(1, 'Order must contain at least one item.')
});

export async function POST(request: NextRequest) {
  try {
    const session = await validateCustomerSession();
    const body = await request.json();
    const result = createOrderSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({
        data: null,
        error: result.error.issues[0].message,
      }, { status: 400 });
    }

    const { paymentMode, specialNotes, voucherCode, items } = result.data;

    if (paymentMode === 'cash') {
      const forwardedFor = request.headers.get('x-forwarded-for');
      const clientIp = forwardedFor ? forwardedFor.split(',')[0].trim() : (request.headers.get('x-real-ip') || 'unknown');
      const restaurantIp = process.env.RESTAURANT_BROADBAND_IP;

      if (restaurantIp && clientIp !== restaurantIp && clientIp !== '::1' && clientIp !== '127.0.0.1') {
        return NextResponse.json({
          data: null,
          error: 'Physical presence required for cash orders. Please connect to the restaurant Wi-Fi.'
        }, { status: 403 });
      }
    }

    const orderData = await prisma.$transaction(async (tx) => {
      let subtotalAmount = new Decimal(0);
      const orderItemsToCreate = [];

      for (const item of items) {
        const menuItem = await tx.menuItem.findUnique({
          where: { id: item.menuItemId }
        });

        if (!menuItem || !menuItem.isAvailable || menuItem.stockQuantity <= 0) {
          throw new Error(`Item "${menuItem?.name || item.menuItemId}" is sold out or unavailable.`);
        }

        if (menuItem.stockQuantity < item.quantity) {
          throw new Error(`Only ${menuItem.stockQuantity} portions remaining for "${menuItem.name}".`);
        }

        let unitPrice = new Decimal(menuItem.price.toString());

        if (item.variantId) {
          const variant = await tx.itemVariant.findUnique({
            where: { id: item.variantId }
          });
          if (!variant || variant.menuItemId !== menuItem.id || !variant.isAvailable) {
             throw new Error(`Variant ${item.variantId} is unavailable or invalid.`);
          }
          unitPrice = unitPrice.add(new Decimal(variant.extraPrice.toString()));
        }

        const itemTotal = unitPrice.mul(new Decimal(item.quantity));
        subtotalAmount = subtotalAmount.add(itemTotal);

        // Deduct inventory stock quantity automatically
        const newStock = Math.max(0, menuItem.stockQuantity - item.quantity);
        await tx.menuItem.update({
          where: { id: item.menuItemId },
          data: {
            stockQuantity: newStock,
            isAvailable: newStock > 0 ? menuItem.isAvailable : false, // auto-86 if stock hits 0
          }
        });

        orderItemsToCreate.push({
          menuItemId: item.menuItemId,
          variantId: item.variantId,
          quantity: item.quantity,
          unitPrice: unitPrice.toString(),
          notes: item.notes
        });
      }

      // Handle Voucher Code Validation and Discount Calculation
      let discountAmount = new Decimal(0);
      let appliedVoucher = null;

      if (voucherCode) {
        appliedVoucher = await tx.voucher.findUnique({
          where: { code: voucherCode.toUpperCase().trim() }
        });

        if (!appliedVoucher || appliedVoucher.isUsed) {
          throw new Error('Voucher code is invalid or has already been redeemed.');
        }

        discountAmount = subtotalAmount.mul(new Decimal(appliedVoucher.discountPct)).div(100);
      }

      const totalAmountWithGst = subtotalAmount.mul(new Decimal(1.05)); // 5% GST
      const finalAmount = totalAmountWithGst.sub(discountAmount);

      const newOrder = await tx.order.create({
        data: {
          userId: session.user.id,
          tableId: session.tableId,
          status: 'pending',
          totalAmount: totalAmountWithGst.toFixed(2),
          discount: discountAmount.toFixed(2),
          finalAmount: finalAmount.toFixed(2),
          paymentMode: paymentMode,
          voucherCode: appliedVoucher ? appliedVoucher.code : null,
          specialNotes: specialNotes,
          items: {
            create: orderItemsToCreate
          }
        },
        include: {
          items: true
        }
      });

      // Invalidate the single-use voucher so it can NEVER be reused
      if (appliedVoucher) {
        await tx.voucher.update({
          where: { id: appliedVoucher.id },
          data: {
            isUsed: true,
            orderId: newOrder.id,
            usedAt: new Date(),
          }
        });
      }

      return newOrder;
    });

    const paymentGateway = PaymentFactory.getGateway(paymentMode);
    const paymentResponse = await paymentGateway.initializeTransaction({
      amount: Number(orderData.finalAmount),
      orderId: orderData.id,
      currency: 'INR'
    });

    return NextResponse.json({
      data: {
        order: orderData,
        payment: paymentResponse
      },
      error: null,
    });

  } catch (error: any) {
    const isAuthError = error.message.includes('Unauthorized');
    const isBusinessLogicError = error.message.includes('unavailable') || error.message.includes('sold out') || error.message.includes('invalid') || error.message.includes('portions remaining') || error.message.includes('Voucher');

    return NextResponse.json({
      data: null,
      error: error.message || 'Internal server error',
    }, { status: isAuthError ? 401 : isBusinessLogicError ? 400 : 500 });
  }
}
