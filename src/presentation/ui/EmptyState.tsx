import type { ReactNode } from 'react';
import { Inbox } from 'lucide-react';

export function EmptyState({ title, description, action, inline = false }: {
  title: string;
  description: string;
  action?: ReactNode;
  inline?: boolean;
}) {
  return <div className={`md-empty-state${inline ? ' md-empty-state--inline' : ''}`}>
    <span className="md-empty-state-icon" aria-hidden="true"><Inbox size={24} /></span>
    <h2>{title}</h2>
    <p>{description}</p>
    {action && <div className="md-empty-state-action">{action}</div>}
  </div>;
}
