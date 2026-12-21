import type { Metadata } from 'next';
import { loadPayments, PAYOUTS_NOTE } from '@/lib/payments';
import { getStore } from '@/lib/store';
import { TABLES } from '@/lib/tables';
import { getSettings } from '@/lib/repo';
import { formatDateTime, formatMoney, formatNumber } from '@/lib/format';
import { Alert, Badge, Card, EmptyState, SectionHeading, Stat } from '@/components/ui';
import { RefundRequestForm, RefundStatusActions } from '@/components/admin-refunds';

export const metadata: Metadata = { title: 'Payments', robots: { index: false, follow: false } };

export default async function AdminPaymentsPage() {
  const [payments, refunds, settings] = await Promise.all([
    loadPayments(),
    getStore().list(TABLES.refund, undefined, { sortBy: 'createdAt', sortDirection: 'desc', limit: 100 }),
    getSettings(),
  ]);

  return (
    <div>
      <SectionHeading
        eyebrow="Money"
        title="Payments and payouts"
        description="Read directly from the Atai payment feed. The console never talks to a gateway."
      />

      {!payments.ok ? (
        <div className="mt-5">
          <Alert tone="danger" title="Payment feed unavailable">
            {payments.error} Revenue, refunds and plan reconciliation stay disabled until the runtime is
            connected — there is no fallback gateway.
          </Alert>
        </div>
      ) : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Collected"
          value={payments.ok ? formatMoney(payments.totalMinor, payments.currency) : '—'}
          tone="accent"
          hint="Settled statuses only"
        />
        <Stat label="Payments" value={payments.ok ? formatNumber(payments.payments.length) : '—'} />
        <Stat
          label="Refund requests"
          value={formatNumber(refunds.length)}
          hint={`${refunds.filter((row) => row.status === 'refunded').length} refunded`}
        />
        <Stat
          label="Paid plans"
          value={formatNumber(settings.plans.filter((plan) => plan.priceMonthly > 0).length)}
          hint="Catalog prices set in settings"
        />
      </div>

      <div className="mt-8">
        <SectionHeading eyebrow="Feed" title="Payment history" />
        <div className="mt-4">
          {!payments.ok ? (
            <EmptyState
              title="No payment feed"
              description="Once ATAI_API_KEY is configured, every payment attributed to this business appears here."
            />
          ) : payments.payments.length === 0 ? (
            <EmptyState
              title="No payments yet"
              description="Payments appear as soon as someone completes a plan checkout."
            />
          ) : (
            <Card className="p-0">
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Payment</th>
                      <th scope="col">Customer</th>
                      <th scope="col">Amount</th>
                      <th scope="col">Status</th>
                      <th scope="col">Subscription</th>
                      <th scope="col">Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.payments.map((payment) => (
                      <tr key={payment.paymentId}>
                        <td className="font-mono text-[11px] text-ink">{payment.paymentId}</td>
                        <td className="text-xs">{payment.customerEmail ?? '—'}</td>
                        <td className="whitespace-nowrap text-xs font-semibold text-ink">
                          {formatMoney(payment.amount, payment.currency ?? 'USD')}
                        </td>
                        <td>
                          <Badge tone={payment.status.toLowerCase() === 'paid' ? 'success' : 'neutral'}>
                            {payment.status}
                          </Badge>
                        </td>
                        <td className="font-mono text-[11px]">{payment.subscriptionId ?? '—'}</td>
                        <td className="whitespace-nowrap text-xs">
                          {payment.createdAt ? formatDateTime(new Date(payment.createdAt).toISOString()) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {payments.pageFull ? (
                <p className="border-t border-paper-line px-4 py-3 text-xs text-ink-mute">
                  The feed filled its page — more payments exist than shown here.
                </p>
              ) : null}
            </Card>
          )}
        </div>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <section>
          <SectionHeading
            eyebrow="Refunds"
            title="Refund policy records"
            description="The runtime has no refund call, so refunds are tracked as app data with a manual step."
          />
          <div className="mt-4">
            {refunds.length === 0 ? (
              <EmptyState
                title="No refund requests"
                description="Record a request here when a customer asks for money back."
              />
            ) : (
              <Card className="p-0">
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th scope="col">Payment</th>
                        <th scope="col">Amount</th>
                        <th scope="col">Status</th>
                        <th scope="col">Requested</th>
                        <th scope="col">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {refunds.map((refund) => (
                        <tr key={String(refund.id)}>
                          <td>
                            <span className="font-mono text-[11px] text-ink">{String(refund.paymentId)}</span>
                            <span className="block text-xs text-ink-mute">{String(refund.customerEmail ?? '—')}</span>
                          </td>
                          <td className="whitespace-nowrap text-xs">
                            {formatMoney(Number(refund.amount), String(refund.currency ?? 'USD'))}
                          </td>
                          <td>
                            <Badge
                              tone={
                                refund.status === 'refunded'
                                  ? 'success'
                                  : refund.status === 'declined'
                                    ? 'danger'
                                    : 'neutral'
                              }
                            >
                              {String(refund.status)}
                            </Badge>
                          </td>
                          <td className="whitespace-nowrap text-xs">
                            {formatDateTime(String(refund.createdAt ?? ''))}
                          </td>
                          <td>
                            <RefundStatusActions refundId={String(refund.id)} status={String(refund.status)} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
          </div>
        </section>

        <aside className="space-y-6">
          <Card className="p-5">
            <p className="eyebrow">Record a refund</p>
            <div className="mt-3">
              <RefundRequestForm />
            </div>
          </Card>
          <Card className="p-5">
            <p className="eyebrow">Payout records</p>
            <p className="mt-2 text-sm leading-6 text-ink-mute">{PAYOUTS_NOTE}</p>
          </Card>
        </aside>
      </div>
    </div>
  );
}
