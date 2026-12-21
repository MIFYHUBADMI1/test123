'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Plan } from '@/lib/plans';

export default function PlanButtons({
  plans,
  signedIn,
  currentPlan,
}: {
  plans: Plan[];
  signedIn: boolean;
  currentPlan?: string;
}) {
  const [pendingPlan, setPendingPlan] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function checkout(plan: Plan) {
    setPendingPlan(plan.id);
    setError(null);
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId: plan.id }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? 'Checkout is unavailable right now.');
        setPendingPlan(null);
        return;
      }
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      setError('Checkout did not return a URL.');
      setPendingPlan(null);
    } catch {
      setError('Network error. Try again.');
      setPendingPlan(null);
    }
  }

  return (
    <div className="space-y-4">
      {error ? (
        <div className="rounded-lg border border-ember/30 bg-ember-soft px-3 py-2 text-sm text-ember-dark">
          {error}
        </div>
      ) : null}
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan, index) => {
          const isCurrent = currentPlan === plan.id;
          return (
            <div
              key={plan.id}
              className={`lift animate-rise relative flex flex-col overflow-hidden rounded-2xl border p-6 ${
                plan.highlighted
                  ? 'border-ember/40 bg-white shadow-glow'
                  : 'border-paper-line bg-white'
              }`}
              style={{ animationDelay: `${index * 70}ms` }}
            >
              {plan.highlighted ? (
                <span className="pointer-events-none absolute -right-14 -top-14 h-32 w-32 rounded-full bg-ember/15 blur-2xl" aria-hidden />
              ) : null}
              <div className="flex items-center justify-between">
                <p className="eyebrow">{plan.name}</p>
                {plan.highlighted ? (
                  <span className="chip border-ember/30 bg-ember-soft text-ember-dark">Most popular</span>
                ) : null}
              </div>
              <p className="mt-3 font-display text-4xl font-semibold text-ink">
                ${plan.priceMonthly}
                <span className="text-sm font-normal text-ink-mute">/month</span>
              </p>
              <p className="mt-2 text-sm leading-6 text-ink-mute">{plan.blurb}</p>
              <ul className="mt-4 flex-1 space-y-2 text-sm text-ink-soft">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-2">
                    <span aria-hidden className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-moss-soft text-[10px] text-moss">
                      ✓
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                {plan.priceMonthly === 0 ? (
                  <Link href={signedIn ? '/dashboard' : '/signup'} className="btn-ghost w-full">
                    {isCurrent ? 'Current plan' : signedIn ? 'Go to dashboard' : 'Start free'}
                  </Link>
                ) : (
                  <button
                    type="button"
                    className={`${plan.highlighted ? 'btn-accent' : 'btn-primary'} w-full`}
                    onClick={() => checkout(plan)}
                    disabled={pendingPlan !== null || isCurrent}
                  >
                    {isCurrent
                      ? 'Current plan'
                      : pendingPlan === plan.id
                        ? 'Opening checkout…'
                        : `Choose ${plan.name}`}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
