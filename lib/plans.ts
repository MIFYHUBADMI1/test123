export interface Plan {
  id: string;
  name: string;
  priceMonthly: number;
  maxWaitlists: number;
  maxSignups: number;
  blurb: string;
  features: string[];
  productEnv?: string;
  /** Catalog product id (pdt_…) used for checkout. Editable in the owner console. */
  productId?: string;
  highlighted?: boolean;
}

export const DEFAULT_PLANS: Plan[] = [
  {
    id: 'free',
    name: 'Free',
    priceMonthly: 0,
    maxWaitlists: 1,
    maxSignups: 100,
    blurb: 'One launch, one page, zero cost.',
    features: ['1 waitlist', 'Up to 100 signups', 'Referral links', 'Basic signup list'],
  },
  {
    id: 'pro',
    name: 'Pro',
    priceMonthly: 19,
    maxWaitlists: 5,
    maxSignups: 5000,
    blurb: 'For solo founders shipping their first few products.',
    features: ['5 waitlists', 'Up to 5,000 signups', 'Referral rewards', 'AI launch copy', 'Email notifications'],
    productEnv: 'ATAI_PRODUCT_ID_PRO',
    highlighted: true,
  },
  {
    id: 'business',
    name: 'Business',
    priceMonthly: 49,
    maxWaitlists: 25,
    maxSignups: 50000,
    blurb: 'For teams running several launches at once.',
    features: ['25 waitlists', 'Up to 50,000 signups', 'Early-access grants', 'Analytics export', 'Priority support'],
    productEnv: 'ATAI_PRODUCT_ID_BUSINESS',
  },
];

export const planById = (plans: Plan[], id: string): Plan =>
  plans.find((plan) => plan.id === id) ?? plans[0];
