import type { Metadata } from 'next';
import { listMessages } from '@/lib/repo';
import { formatDateTime, formatNumber } from '@/lib/format';
import { Badge, Card, EmptyState, SectionHeading, Stat } from '@/components/ui';
import AdminMessageActions from '@/components/admin-message-actions';

export const metadata: Metadata = { title: 'Messages', robots: { index: false, follow: false } };

export default async function AdminMessagesPage() {
  const messages = await listMessages();
  return (
    <div>
      <SectionHeading
        eyebrow="Inbox"
        title="Messages and requests"
        description="Everything submitted through the public contact form lands here."
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Total" value={formatNumber(messages.length)} />
        <Stat
          label="New"
          value={formatNumber(messages.filter((message) => message.status === 'new').length)}
          tone="accent"
        />
        <Stat label="Closed" value={formatNumber(messages.filter((message) => message.status === 'closed').length)} />
      </div>

      <div className="mt-6 space-y-3">
        {messages.length === 0 ? (
          <EmptyState
            title="No messages yet"
            description="Contact form submissions appear here with the sender's address."
          />
        ) : (
          messages.map((message) => (
            <Card key={message.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold text-ink">{message.subject}</h2>
                    <Badge tone={message.status === 'new' ? 'danger' : message.status === 'closed' ? 'neutral' : 'info'}>
                      {message.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-ink-mute">
                    {message.name} ·{' '}
                    <a href={`mailto:${message.email}`} className="hover:underline">
                      {message.email}
                    </a>{' '}
                    · {formatDateTime(message.createdAt)}
                  </p>
                </div>
                <AdminMessageActions messageId={message.id} status={message.status} />
              </div>
              <p className="mt-3 whitespace-pre-line border-t border-paper-line pt-3 text-sm leading-6 text-ink-soft">
                {message.message}
              </p>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
