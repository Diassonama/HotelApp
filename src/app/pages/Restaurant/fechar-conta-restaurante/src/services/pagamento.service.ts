export class PagamentoService {
  private paymentMethod: string;
  private amount: number;

  constructor() {
    this.paymentMethod = '';
    this.amount = 0;
  }

  setPaymentMethod(method: string): void {
    this.paymentMethod = method;
  }

  setAmount(amount: number): void {
    this.amount = amount;
  }

  finalizeOrder(): boolean {
    // Logic to finalize the order
    if (this.amount > 0 && this.paymentMethod) {
      console.log(`Order finalized with payment method: ${this.paymentMethod} for amount: €${this.amount.toFixed(2)}`);
      return true;
    }
    console.error('Order cannot be finalized. Please check the payment method and amount.');
    return false;
  }

  processPayment(): string {
    // Logic to process the payment
    if (this.finalizeOrder()) {
      return `Payment of €${this.amount.toFixed(2)} processed successfully using ${this.paymentMethod}.`;
    }
    return 'Payment processing failed.';
  }
}