import { IPaymentGateway } from './IPaymentGateway';
import { CashPaymentGateway } from './CashPaymentGateway';
import { RazorpayGateway } from './RazorpayGateway';
import { SepoliaCryptoGateway } from './SepoliaCryptoGateway';

export class PaymentFactory {
  static getGateway(providerOverride?: string | null): IPaymentGateway {
    const provider = providerOverride || process.env.PAYMENT_PROVIDER || 'cash';

    switch (provider.toLowerCase()) {
      case 'razorpay':
      case 'card':
      case 'upi':
        return new RazorpayGateway();
      case 'sepolia':
      case 'crypto':
        return new SepoliaCryptoGateway();
      case 'cash':
      default:
        return new CashPaymentGateway();
    }
  }
}
