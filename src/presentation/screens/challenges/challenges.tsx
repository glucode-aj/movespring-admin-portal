import { useEffect, useState } from 'react';
import type { Challenge } from '../../../domain/entities/portal';
import { navigate } from '../../../core/routing/router';
import { usePortalRepository } from '../../PortalDataProvider';
import { Button } from '../../ui/Button';
import { EmptyState } from '../../ui/EmptyState';
import DashboardScreen from '../dashboard/dashboard';

const formatDate = (date: string) => date ? new Date(`${date}T00:00:00`).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Not set';

export default function ChallengesScreen() {
  const repository = usePortalRepository();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [filter, setFilter] = useState('ALL');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let cancelled = false;
    repository.challenges.list().then(records => {
      if (!cancelled) { setChallenges(records); setError(''); }
    }).catch(error => {
      if (!cancelled) setError(error instanceof Error ? error.message : 'Unable to load challenges.');
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [repository, attempt]);
  const visible = challenges.filter(challenge => filter === 'ALL' || challenge.status === filter);
  return <DashboardScreen activeTab="challenges">
    <section className="challenge-management" aria-busy={loading}>
      <div className="challenge-management-head">
        <div><h1>Challenges</h1><p>Create challenges, save drafts, and update your published challenges.</p></div>
        <Button variant="primary" onClick={() => navigate('/add-challenge')}>+ New Challenge</Button>
      </div>
      <div className="challenge-filters" role="group" aria-label="Filter challenges">
        {[['ALL', 'All challenges'], ['DRAFT', 'Drafts'], ['PUBLISHED', 'Published']].map(([value, label]) =>
          <Button key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label} ({challenges.filter(c => value === 'ALL' || c.status === value).length})</Button>)}
      </div>
      {loading ? <p role="status">Loading challenges…</p> : error ? <div role="alert"><p>{error}</p><Button onClick={() => { setLoading(true); setAttempt(attempt + 1); }}>Try again</Button></div> : visible.length === 0 ?
        <EmptyState title={filter === 'DRAFT' ? 'No drafts yet' : filter === 'PUBLISHED' ? 'No published challenges yet' : 'No challenges to show'}
          description={filter === 'PUBLISHED' ? 'Publish a challenge when you are ready for employees to join.' : 'Start a new challenge and save it as a draft whenever you need more time.'}
          action={<Button variant="primary" className="md-empty-state-cta" onClick={() => navigate('/add-challenge')}>New Challenge <span aria-hidden="true">→</span></Button>} /> :
        <div className="md-list-surface" role="region" aria-label="Challenge list" tabIndex={0}>
          <table className="md-list-table challenge-table">
            <caption className="ui-sr-only">Challenges</caption>
            <thead><tr>
              <th scope="col">Challenge Name</th><th scope="col">Start Date</th><th scope="col">End Date</th><th scope="col">Publication</th><th scope="col"><span className="ui-sr-only">Actions</span></th>
            </tr></thead>
            <tbody>{visible.map(challenge => <tr key={challenge.id} className="md-list-row">
              <td>{challenge.name}</td>
              <td>{formatDate(challenge.startDate)}</td>
              <td>{formatDate(challenge.endDate)}</td>
              <td><span className={`challenge-status challenge-status-${challenge.status.toLowerCase()}`}>{challenge.status === 'DRAFT' ? 'Draft' : 'Published'}</span></td>
              <td><Button aria-label={`Edit ${challenge.name}`} onClick={() => navigate('/edit-challenge', { id: challenge.id })}>Edit →</Button></td>
            </tr>)}</tbody>
          </table>
        </div>}
    </section>
  </DashboardScreen>;
}
