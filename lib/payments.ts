import { ataiConfigured, describeAtaiError, getAtai } from './atai';

export interface PaymentView {
  paymentId: string;
  amount: number | null;
  currency: string | null;
  status: string;
  createdAt: number | null;
  customerEmail: string | null;
  subscriptionId: string | null;
}

export interface PaymentsResult {
  ok: boolean;
  configured: boolean;
  error?: string;
  payments: PaymentView[];
  totalMinor: number;
  currency: string;
  pageFull: boolean;
}

export async function loadPayments(): Promise<PaymentsResult> {
  const base = { configured: ataiConfigured(), payments: [] as PaymentView[], totalMinor: 0, currency: 'USD', pageFull: false };
  if (!ataiConfigured()) {
    return {
      ...base,
      ok: false,
      error: 'Payments are unavailable: ATAI_API_KEY is not configured on the server.',
    };
  }
  try {
    const result = await getAtai().payments.listPayments({ limit: 100 });
    const payments: PaymentView[] = result.payments.map((payment) => ({
      paymentId: payment.paymentId,
      amount: payment.amount,
      currency: payment.currency,
      status: payment.status,
      createdAt: payment.createdAt,
      customerEmail: payment.customerEmail,
      subscriptionId: payment.subscriptionId,
    }));
    const totalMinor = payments
      .filter((payment) => ['paid', 'succeeded', 'completed', 'active'].includes(payment.status.toLowerCase()))
      .reduce((sum, payment) => sum + (payment.amount ?? 0), 0);
    return {
      ...base,
      ok: true,
      payments,
      totalMinor,
      currency: payments.find((payment) => payment.currency)?.currency ?? 'USD',
      pageFull: result.pageFull,
    };
  } catch (error) {
    return { ...base, ok: false, error: describeAtaiError(error) };
  }
}

export const PAYOUTS_NOTE =
  'Payout settlements are owned by the platform account, so application keys cannot read them. Record payouts manually against the payment feed when you reconcile.';
