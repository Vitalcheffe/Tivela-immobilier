import { paymentsEnabled } from '@/lib/billing';
import { availableProviders, type CheckoutResult, type PaymentProvider } from '@/lib/payments';

export interface DepositCheckoutInput {
  amount: number;
  currency: 'MAD' | 'AED' | 'EUR';
  email: string;
  successUrl: string;
  cancelUrl: string;
  label: string;
}

function stripeReady(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim());
}

function cmiReady(): boolean {
  return Boolean(process.env.CMI_MERCHANT_ID?.trim() && process.env.CMI_STORE_KEY?.trim());
}

async function stripeDeposit(input: DepositCheckoutInput): Promise<CheckoutResult> {
  const secret = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secret) return { enabled: true, provider: 'stripe', url: null, reason: 'missing_keys' };
  const currency = input.currency.toLowerCase();
  const body = new URLSearchParams({
    mode: 'payment',
    success_url: input.successUrl,
    cancel_url: input.cancelUrl,
    customer_email: input.email,
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': currency,
    'line_items[0][price_data][unit_amount]': String(Math.round(input.amount * 100)),
    'line_items[0][price_data][product_data][name]': input.label.slice(0, 120)
  });
  try {
    const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secret}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body
    });
    const json = (await res.json()) as { url?: string };
    if (!res.ok || !json.url) return { enabled: true, provider: 'stripe', url: null, reason: 'provider_error' };
    return { enabled: true, provider: 'stripe', url: json.url, reason: null };
  } catch {
    return { enabled: true, provider: 'stripe', url: null, reason: 'provider_error' };
  }
}

function cmiDeposit(input: DepositCheckoutInput): CheckoutResult {
  const merchant = process.env.CMI_MERCHANT_ID?.trim();
  const gateway = process.env.CMI_GATEWAY_URL?.trim() || 'https://payment.cmi.co.ma/fim/est3Dgate';
  if (!merchant || !cmiReady()) return { enabled: true, provider: 'cmi', url: null, reason: 'missing_keys' };
  const url = new URL(gateway);
  url.searchParams.set('clientid', merchant);
  url.searchParams.set('amount', input.amount.toFixed(2));
  url.searchParams.set('currency', input.currency === 'EUR' ? '978' : '504');
  url.searchParams.set('okUrl', input.successUrl);
  url.searchParams.set('failUrl', input.cancelUrl);
  url.searchParams.set('email', input.email);
  url.searchParams.set('BillToName', input.label.slice(0, 80));
  return { enabled: true, provider: 'cmi', url: url.toString(), reason: null };
}

export async function createDepositCheckout(
  input: DepositCheckoutInput,
  preferred?: PaymentProvider
): Promise<CheckoutResult> {
  if (!paymentsEnabled()) {
    return { enabled: false, provider: null, url: null, reason: 'payments_disabled' };
  }
  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    return { enabled: true, provider: null, url: null, reason: 'missing_keys' };
  }
  const providers = availableProviders();
  if (providers.length === 0) {
    return { enabled: true, provider: null, url: null, reason: 'missing_keys' };
  }
  const provider = preferred && providers.includes(preferred) ? preferred : providers[0];
  if (provider === 'cmi') return cmiDeposit(input);
  if (!stripeReady()) return { enabled: true, provider: 'stripe', url: null, reason: 'missing_keys' };
  return stripeDeposit(input);
}
