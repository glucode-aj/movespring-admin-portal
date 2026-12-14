import { EmptyState } from '../../ui/EmptyState';
import { usePortalRepository } from '../../PortalDataProvider';
import { NavBar } from '../../ui/NavBar';
import { Card } from '../../ui/Card';
import React, { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import type { Challenge } from '../../../domain/entities/portal';
import { navigateTab } from '../../../core/routing/router';

import type { Tab } from '../../../core/routing/router';

interface DashboardScreenProps {
  onNavigateTab?: (tab: Tab) => void;
  onOpenReports?: () => void;
  /** Optional override. By default the "New Challenge" button opens the add-challenge form. */
  onAddChallenge?: () => void;
  activeTab?: Tab;
  adminName?: string;
  companyName?: string;
  /** Replaces the default Overview content (used for the Employees / Reports pages). */
  children?: React.ReactNode;
}

/** Shared dashboard shell; screen layouts live in presentation/styles. */

/** Approximation of the brand mark. Swap for the exported Figma SVG for pixel accuracy. */
const Mark: React.FC = () => (
  <svg viewBox="0 0 99 151" fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M97.1 19.6A55 55 0 1 0 73.8 106.7L63.9 79.4A26 26 0 1 1 74.9 38.3Z" />
    <path d="M53 117A62 62 0 0 0 99 99V105A46 46 0 0 1 53 151Z" />
  </svg>
);

/** Compact dashboard preview; full draft and published management lives on Challenges. */
const ScheduledChallenges: React.FC = () => {
  const repository = usePortalRepository();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    repository.challenges.list().then(records => {
      // New challenges are stored first. Drafts remain in the full management list.
      if (!cancelled) setChallenges(records.filter(challenge => challenge.status === 'PUBLISHED').slice(0, 4));
    }).catch(error => {
      if (!cancelled) setError(error instanceof Error ? error.message : 'Unable to load scheduled challenges.');
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [repository]);

  return (
    <section className="md-sched" aria-labelledby="scheduled-challenges-title" aria-busy={loading}>
      <div className="md-sched-head">
        <div className="md-sched-heading">
          <h2 id="scheduled-challenges-title" className="md-sched-title">Scheduled Challenges</h2>
        </div>
        <div className="md-sched-actions">
          <a className="md-sched-see-all" href="#/challenges">See all <span aria-hidden="true">→</span></a>
        </div>
      </div>
      {loading ? <p role="status">Loading scheduled challenges…</p> : error ? <p role="alert">{error}</p> : challenges.length === 0 ?
        <EmptyState title="No scheduled challenges yet" description="Create and publish a challenge to see it here."
          action={<a className="md-empty-state-cta" href="#/add-challenge">New Challenge <span aria-hidden="true">→</span></a>} /> :
        <div className="md-list-surface" role="region" aria-label="Scheduled challenge list" tabIndex={0}>
          <table className="md-list-table md-sched-table">
            <caption className="ui-sr-only">Scheduled challenges</caption>
            <thead><tr><th scope="col">Challenge Name</th><th scope="col">Type</th><th scope="col">Starts</th><th scope="col">Enrollment</th></tr></thead>
            <tbody>{challenges.map(challenge => {
              const enrollment = repository.dashboard.scheduledChallenges.find(record => record.id === challenge.id)?.enrolled;
              const date = challenge.startDate ? new Date(`${challenge.startDate}T00:00:00`).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Not set';
              return <tr key={challenge.id} className="md-list-row md-sched-row">
                <td>{challenge.name}</td>
                <td>{challenge.challengeType.replaceAll('_', ' ').toLowerCase()} challenge</td>
                <td>{date}</td>
                <td>{enrollment ?? '—'}</td>
              </tr>;
            })}</tbody>
          </table>
        </div>}
    </section>
  );
};

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  onNavigateTab,
  onOpenReports,
  activeTab = 'overview',
  adminName = 'Mandlakazi',
  companyName = 'Glucode',
  children,
}) => {
  const repository = usePortalRepository();

  const activeChallenge = repository.dashboard.activeChallenge;

  const handleTab = (tab: Tab) => {
    if (tab === 'reports' && onOpenReports) {
      onOpenReports();
    } else {
      (onNavigateTab ?? navigateTab)(tab);
    }
  };

  const pct = Math.max(0, Math.min(100, activeChallenge.progressPercentage));

  return (
    <div className="md-root">
      
      <div className="md-shell">
        {/* Header bar */}
        <NavBar activeTab={activeTab} adminName={adminName} onNavigate={handleTab} brand={<Mark />} />

        <main className="md-main">
          {children ?? (
          <>
          {/* Top cards */}
          <div className="md-top">
            <Card as="section" className="md-card md-card-id">
              <Mark />
              <h2 className="md-company">{companyName} Admin Portal</h2>
            </Card>

            <Card as="section" className="md-card md-card-challenge">
              <div className="md-challenge-top">
                <div className="md-challenge-left">
                  <span className="md-chip">{activeChallenge.name}</span>
                  <section className="md-teams" aria-labelledby="top-teams-title">
                    <h2 id="top-teams-title" className="md-teams-title">Top Teams</h2>
                    <div className="md-list-surface">
                      <table className="md-list-table md-teams-table">
                        <caption className="ui-sr-only">Top teams</caption>
                        <thead><tr><th scope="col">Team</th><th scope="col">Points</th><th scope="col"><span className="ui-sr-only">Actions</span></th></tr></thead>
                        <tbody>{activeChallenge.topTeams.length === 0 && <tr><td colSpan={3}><EmptyState inline title="No teams yet" description="Team rankings will appear here when teams join the challenge." /></td></tr>}{activeChallenge.topTeams.map((team, idx) => (
                          <tr key={team.id} className="md-list-row md-team-row">
                            <td><div className="md-team-who">
                              <span className="md-team-rank" data-tone={idx % 3} aria-label={`Rank ${idx + 1}`}>#{idx + 1}</span>
                              <span className="md-team-name">{team.name}</span>
                            </div></td>
                            <td className="md-team-pts">{team.points}</td>
                            <td><a className="md-team-open" href={`#/team-activity?${new URLSearchParams({ id: team.id, from: 'dashboard' })}`} aria-label={`View ${team.name}`}>
                              <ChevronRight size={18} aria-hidden="true" />
                            </a></td>
                          </tr>
                        ))}</tbody>
                      </table>
                    </div>
                  </section>
                </div>

                <Card className="md-weeks">
                  <span className="md-weeks-num">{activeChallenge.weeksRemaining}</span>
                  <span className="md-weeks-label">weeks remaining</span>
                </Card>
              </div>

              <div className="md-progress">
                <div className="md-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
                  <div className="md-bar-done" style={{ flex: `${pct} 1 0` }} />
                  <div className="md-bar-rest" style={{ flex: `${100 - pct} 1 0` }} />
                </div>
                <span className="md-pct">{pct}%</span>
              </div>
            </Card>
          </div>

          <ScheduledChallenges />
          </>
          )}
        </main>
      </div>
    </div>
  );
};

export default DashboardScreen;
