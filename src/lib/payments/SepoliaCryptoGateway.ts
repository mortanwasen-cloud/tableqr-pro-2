import { IPaymentGateway, PaymentInitializePayload, PaymentVerificationPayload } from './IPaymentGateway';

export class SepoliaCryptoGateway implements IPaymentGateway {
  private merchantWallet: string;

  constructor() {
    this.merchantWallet =
      process.env.MERCHANT_SEPOLIA_WALLET || '0x71C8363879F80e6138e0977454275bE486DA627b';
  }

  async initializeTransaction(payload: PaymentInitializePayload) {
    // 1 INR ~ 0.000004 ETH (approx demonstration rate)
    const ethRate = 0.000004;
    const ethAmount = (payload.amount * ethRate).toFixed(6);

    return {
      success: true,
      provider: 'sepolia',
      orderId: payload.orderId,
      network: 'Ethereum Sepolia Testnet',
      chainId: 11155111,
      recipientAddress: this.merchantWallet,
      cryptoAmount: ethAmount,
      currency: 'ETH',
      memo: `TableQR Order #${payload.orderId.slice(-6).toUpperCase()}`,
    };
  }

  async verifyPayment(payload: PaymentVerificationPayload): Promise<boolean> {
    const { paymentId, txHash } = payload;
    const hash = txHash || paymentId;

    if (!hash) {
      return false;
    }

    // Validate standard EVM transaction hash format (0x followed by 64 hex chars)
    const evmTxRegex = /^0x([A-Fa-f0-9]{64})$/;
    return evmTxRegex.test(hash);
  }

  async refundTransaction(orderId: string, amount?: number): Promise<boolean> {
    // Crypto refunds are manual on-chain transfers
    return false;
  }
}
