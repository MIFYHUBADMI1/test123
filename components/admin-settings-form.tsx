'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { Plan } from '@/lib/plans';

interface Props {
  siteName: string;
  tagline: string;
  supportEmail: string;
  referralRewardText: string;
  referralMilestone: number;
  notifyOnSignup: boolean;
  notifyOnLaunch: boolean;
  featureFlags: { aiCopy: boolean; referrals: boolean; publicDirectory: boolean };
  plans: Plan[];
}

const emptyPlan = (): Plan => ({
  id: `plan-${Date.now().toString(36)}`,
  name: 'New plan',
  priceMonthly: 0,
  maxWaitlists: 1,
  maxSignups: 500,
  blurb: '',
  features: [],
});

export default function AdminSettingsForm(props: Props) {
  const router = useRouter();
  const [plans, setPlans] = useState<Plan[]>(props.plans);
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updatePlan(index: number, patch: Partial<Plan>) {
    setPlans((current) => current.map((plan, position) => (position === index ? { ...plan, ...patch } : plan)));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setSaved(false);
    const form = new FormData(event.currentTarget);
    const payload = {
      siteName: String(form.get('siteName') ?? ''),
      tagline: String(form.get('tagline') ?? ''),
      supportEmail: String(form.get('supportEmail') ?? ''),
      referralRewardText: String(form.get('referralRewardText') ?? ''),
      referralMilestone: Number(form.get('referralMilestone') ?? props.referralMilestone),
      notifyOnSignup: form.get('notifyOnSignup') === 'on',
      notifyOnLaunch: form.get('notifyOnLaunch') === 'on',
      featureFlags: {
        aiCopy: form.get('aiCopy') === 'on',
        referrals: form.get('referrals') === 'on',
        publicDirectory: form.get('publicDirectory') === 'on',
      },
      plans: plans.map((plan) => ({
        ...plan,
        name: String(form.get(`plan-name-${plan.id}`) ?? plan.name),
        priceMonthly: Number(form.get(`plan-price-${plan.id}`) ?? plan.priceMonthly),
        maxWaitlists: Number(form.get(`plan-waitlists-${plan.id}`) ?? plan.maxWaitlists),
        maxSignups: Number(form.get(`plan-signups-${plan.id}`) ?? plan.maxSignups),
        blurb: String(form.get(`plan-blurb-${plan.id}`) ?? plan.blurb),
        features: String(form.get(`plan-features-${plan.id}`) ?? plan.features.join('\n')),
        productId: String(form.get(`plan-product-${plan.id}`) ?? plan.productId ?? ''),
        highlighted: form.get(`plan-highlighted-${plan.id}`) === 'on',
      })),
    };

    try {
      const response = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? 'Could not save settings.');
      } else {
        setSaved(true);
        router.refresh();
      }
    } catch {
      setError('Network error. Try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      {error ? (
        <div className="rounded-lg border border-ember/30 bg-ember-soft px-3 py-2 text-sm text-ember-dark">
          {error}
        </div>
      ) : null}
      {saved ? (
        <div className="rounded-lg border border-moss/30 bg-moss-soft px-3 py-2 text-sm text-moss">
          Settings saved. Public pages use the new values immediately.
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="siteName">
            Site name
          </label>
          <input id="siteName" name="siteName" className="field" defaultValue={props.siteName} required maxLength={60} />
        </div>
        <div>
          <label className="label" htmlFor="supportEmail">
            Support email
          </label>
          <input
            id="supportEmail"
            name="supportEmail"
            type="email"
            className="field"
            defaultValue={props.supportEmail}
            required
            maxLength={254}
          />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="tagline">
          Tagline
        </label>
        <input id="tagline" name="tagline" className="field" defaultValue={props.tagline} required maxLength={160} />
      </div>

      <div>
        <label className="label" htmlFor="referralRewardText">
          Referral copy on public pages
        </label>
        <textarea
          id="referralRewardText"
          name="referralRewardText"
          className="field min-h-[70px]"
          defaultValue={props.referralRewardText}
          required
          maxLength={240}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="referralMilestone">
            Referral milestone
          </label>
          <input
            id="referralMilestone"
            name="referralMilestone"
            type="number"
            min={0}
            max={100}
            step={1}
            className="field"
            defaultValue={props.referralMilestone}
          />
          <p className="mt-1.5 text-xs text-ink-mute">
            Friends needed to unlock early access automatically. Use 0 to switch it off.
          </p>
        </div>
      </div>

      <fieldset>
        <legend className="label">Notifications</legend>
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm text-ink-soft">
            <input type="checkbox" name="notifyOnSignup" defaultChecked={props.notifyOnSignup} className="h-4 w-4" />
            Email the owner when a new signup arrives
          </label>
          <label className="flex items-center gap-2 text-sm text-ink-soft">
            <input type="checkbox" name="notifyOnLaunch" defaultChecked={props.notifyOnLaunch} className="h-4 w-4" />
            Email the list when early access is granted
          </label>
        </div>
      </fieldset>

      <fieldset>
        <legend className="label">Feature flags</legend>
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm text-ink-soft">
            <input type="checkbox" name="aiCopy" defaultChecked={props.featureFlags.aiCopy} className="h-4 w-4" />
            AI launch copy (atai.ai)
          </label>
          <label className="flex items-center gap-2 text-sm text-ink-soft">
            <input type="checkbox" name="referrals" defaultChecked={props.featureFlags.referrals} className="h-4 w-4" />
            Referral tracking on public pages
          </label>
          <label className="flex items-center gap-2 text-sm text-ink-soft">
            <input
              type="checkbox"
              name="publicDirectory"
              defaultChecked={props.featureFlags.publicDirectory}
              className="h-4 w-4"
            />
            List waitlists in the public directory
          </label>
        </div>
      </fieldset>

      <div>
        <div className="flex items-center justify-between">
          <p className="label mb-0">Plans and prices</p>
          <button
            type="button"
            className="btn-quiet text-xs"
            onClick={() => setPlans((current) => [...current, emptyPlan()])}
          >
            Add plan
          </button>
        </div>
        <div className="mt-3 space-y-3">
          {plans.map((plan, index) => (
            <div key={plan.id} className="rounded-xl border border-paper-line bg-paper-sunk/50 p-4">
              <input type="hidden" name={`plan-id-${plan.id}`} value={plan.id} />
              <div className="grid gap-3 sm:grid-cols-4">
                <div className="sm:col-span-2">
                  <label className="label" htmlFor={`plan-name-${plan.id}`}>
                    Name
                  </label>
                  <input
                    id={`plan-name-${plan.id}`}
                    name={`plan-name-${plan.id}`}
                    className="field"
                    defaultValue={plan.name}
                    maxLength={40}
                    onChange={(event) => updatePlan(index, { name: event.target.value })}
                  />
                </div>
                <div>
                  <label className="label" htmlFor={`plan-price-${plan.id}`}>
                    Price / mo
                  </label>
                  <input
                    id={`plan-price-${plan.id}`}
                    name={`plan-price-${plan.id}`}
                    type="number"
                    min={0}
                    step={1}
                    className="field"
                    defaultValue={plan.priceMonthly}
                    onChange={(event) => updatePlan(index, { priceMonthly: Number(event.target.value) })}
                  />
                </div>
                <div>
                  <label className="label" htmlFor={`plan-waitlists-${plan.id}`}>
                    Waitlists
                  </label>
                  <input
                    id={`plan-waitlists-${plan.id}`}
                    name={`plan-waitlists-${plan.id}`}
                    type="number"
                    min={1}
                    step={1}
                    className="field"
                    defaultValue={plan.maxWaitlists}
                    onChange={(event) => updatePlan(index, { maxWaitlists: Number(event.target.value) })}
                  />
                </div>
                <div>
                  <label className="label" htmlFor={`plan-signups-${plan.id}`}>
                    Signups
                  </label>
                  <input
                    id={`plan-signups-${plan.id}`}
                    name={`plan-signups-${plan.id}`}
                    type="number"
                    min={1}
                    step={1}
                    className="field"
                    defaultValue={plan.maxSignups}
                    onChange={(event) => updatePlan(index, { maxSignups: Number(event.target.value) })}
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="label" htmlFor={`plan-blurb-${plan.id}`}>
                    Blurb
                  </label>
                  <input
                    id={`plan-blurb-${plan.id}`}
                    name={`plan-blurb-${plan.id}`}
                    className="field"
                    defaultValue={plan.blurb}
                    maxLength={200}
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="label" htmlFor={`plan-product-${plan.id}`}>
                    Catalog product id
                  </label>
                  <input
                    id={`plan-product-${plan.id}`}
                    name={`plan-product-${plan.id}`}
                    className="field font-mono text-xs"
                    defaultValue={plan.productId ?? ''}
                    placeholder="pdt_… (optional on the free plan)"
                  />
                </div>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor={`plan-features-${plan.id}`}>
                    Features (one per line)
                  </label>
                  <textarea
                    id={`plan-features-${plan.id}`}
                    name={`plan-features-${plan.id}`}
                    className="field min-h-[80px] text-xs"
                    defaultValue={plan.features.join('\n')}
                  />
                </div>
                <div className="flex flex-col justify-between gap-2">
                  <label className="flex items-center gap-2 text-sm text-ink-soft">
                    <input
                      type="checkbox"
                      name={`plan-highlighted-${plan.id}`}
                      defaultChecked={plan.highlighted}
                      className="h-4 w-4"
                    />
                    Highlight as most popular
                  </label>
                  {plans.length > 1 ? (
                    <button
                      type="button"
                      className="btn-quiet self-start text-xs text-ember-dark"
                      onClick={() => setPlans((current) => current.filter((item) => item.id !== plan.id))}
                    >
                      Remove plan
                    </button>
                  ) : null}
                </div>
              </div>
              <p className="mt-2 text-[11px] text-ink-mute">
                Checkout uses the product id above. {plan.productEnv ? (
                  <>
                    Fallback: <code className="font-mono">{plan.productEnv}</code>.
                  </>
                ) : null}
              </p>
            </div>
          ))}
        </div>
      </div>

      <button type="submit" className="btn-accent" disabled={pending}>
        {pending ? 'Saving…' : 'Save settings'}
      </button>
    </form>
  );
}
