import type { Metadata } from 'next';
import { recentAdminLog } from '@/lib/repo';
import { formatDateTime } from '@/lib/format';
import { Card, EmptyState, SectionHeading } from '@/components/ui';

export const metadata: Metadata = { title: 'Activity log', robots: { index: false, follow: false } };

export default async function AdminActivityPage() {
  const log = await recentAdminLog(200);
  return (
    <div>
      <SectionHeading
        eyebrow="Audit"
        title="Console activity"
        description="Every privileged action the owner console records, newest first."
      />
      <div className="mt-6">
        {log.length === 0 ? (
          <EmptyState
            title="No console actions yet"
            description="Suspend a user, change a plan or edit settings and the action is logged here."
          />
        ) : (
          <Card className="p-0">
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Action</th>
                    <th scope="col">Admin</th>
                    <th scope="col">Target</th>
                    <th scope="col">Details</th>
                    <th scope="col">When</th>
                  </tr>
                </thead>
                <tbody>
                  {log.map((row) => (
                    <tr key={String(row.id)}>
                      <td className="font-medium capitalize text-ink">
                        {String(row.action ?? '').replace(/_/g, ' ')}
                      </td>
                      <td className="text-xs">{String(row.adminEmail ?? '')}</td>
                      <td className="font-mono text-[11px]">{String(row.targetId ?? '—')}</td>
                      <td className="max-w-[280px] truncate text-xs">
                        {row.details ? JSON.stringify(row.details) : '—'}
                      </td>
                      <td className="whitespace-nowrap text-xs">{formatDateTime(String(row.createdAt ?? ''))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
