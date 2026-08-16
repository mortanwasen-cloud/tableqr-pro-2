import { IPaymentGateway, PaymentInitializePayload, PaymentVerificationPayload } from './IPaymentGateway';

export class CashPaymentGateway implements IPaymentGateway {
  async initializeTransaction(payload: PaymentInitializePayload) {
    return {
      success: true,
      provider: 'cash',
      orderId: payload.orderId,
      amount: payload.amount,
      currency: payload.currency || 'INR',
      status: 'pending_cash_collection',
      message: 'Pay cash at your table to your server or at the cashier upon completion.'
    };
  }

  async verifyPayment(payload: PaymentVerificationPayload): Promise<boolean> {
    // Cash verification is validated either by staff on physical collection or via geofence check
    return true;
  }

  async refundTransaction(orderId: string, amount?: number): Promise<boolean> {
    // Cash refunds are manual physical staff disbursements
    return true;
  }
}
