import { billedMad, getPlan, type BillingInterval, type PlanId } from './pricing';
import { paymentsEnabled } from './billing';

export type PaymentProvider = 'stripe' | 'cmi';

export interface CheckoutRequest {
  plan: PlanId;
  interval: BillingInterval;
  currency: 'MAD' | 'AED' | 'EUR';
  email: string;
  successUrl: string;
  cancelUrl: string;
}

export interface CheckoutResult {
  enabled: boolean;
  provider: PaymentProvider | null;
  url: string | null;
  reason: 'payments_disabled' | 'missing_keys' | 'provider_error' | null;
}

function stripeReady(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim());
}

function cmiReady(): boolean {
  return Boolean(process.env.CMI_MERCHANT_ID?.trim() && process.env.CMI_STORE_KEY?.trim());
}

export function availableProviders(): PaymentProvider[] {
  if (!paymentsEnabled()) return [];
  const providers: PaymentProvider[] = [];
  if (stripeReady()) providers.push('stripe');
  if (cmiReady()) providers.push('cmi');
  return providers;
}

async function stripeCheckout(input: CheckoutRequest): Promise<CheckoutResult> {
  const secret = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secret) return { enabled: true, provider: 'stripe', url: null, reason: 'missing_keys' };
  const plan = getPlan(input.plan);
  const amountMad = billedMad(plan, input.interval);
  const body = new URLSearchParams({
    mode: plan.subscription ? 'subscription' : 'payment',
    success_url: input.successUrl,
    cancel_url: input.cancelUrl,
    customer_email: input.email,
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': 'mad',
    'line_items[0][price_data][unit_amount]': String(Math.round(amountMad * 100)),
    'line_items[0][price_data][product_data][name]': `Tivela ${input.plan}`
  });
  if (plan.subscription) {
    body.set('line_items[0][price_data][recurring][interval]', input.interval === 'annual' ? 'year' : 'month');
    if (input.interval === 'annual') {
      body.set('line_items[0][price_data][unit_amount]', String(Math.round(amountMad * 100)));
    }
  }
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

function cmiCheckout(input: CheckoutRequest): CheckoutResult {
  const merchant = process.env.CMI_MERCHANT_ID?.trim();
  const gateway = process.env.CMI_GATEWAY_URL?.trim() || 'https://payment.cmi.co.ma/fim/est3Dgate';
  if (!merchant || !cmiReady()) return { enabled: true, provider: 'cmi', url: null, reason: 'missing_keys' };
  const plan = getPlan(input.plan);
  const amountMad = billedMad(plan, input.interval);
  const url = new URL(gateway);
  url.searchParams.set('clientid', merchant);
  url.searchParams.set('amount', amountMad.toFixed(2));
  url.searchParams.set('currency', '504');
  url.searchParams.set('okUrl', input.successUrl);
  url.searchParams.set('failUrl', input.cancelUrl);
  url.searchParams.set('email', input.email);
  url.searchParams.set('BillToName', input.plan);
  return { enabled: true, provider: 'cmi', url: url.toString(), reason: null };
}

export async function createCheckout(input: CheckoutRequest, preferred?: PaymentProvider): Promise<CheckoutResult> {
  if (!paymentsEnabled()) {
    return { enabled: false, provider: null, url: null, reason: 'payments_disabled' };
  }
  const providers = availableProviders();
  if (providers.length === 0) {
    return { enabled: true, provider: null, url: null, reason: 'missing_keys' };
  }
  const provider = preferred && providers.includes(preferred) ? preferred : providers[0];
  if (provider === 'cmi') return cmiCheckout(input);
  return stripeCheckout(input);
}
