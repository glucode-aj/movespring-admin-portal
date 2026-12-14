import { EmptyState } from '../../ui/EmptyState';
import { usePortalRepository } from '../../PortalDataProvider';
import type { Participant } from '../../../domain/entities/portal';
export type { Participant } from '../../../domain/entities/portal';
import { Button } from '../../ui/Button';
import { ReportChart } from './ReportChart';
import { ChevronRight } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import DashboardScreen from '../dashboard/dashboard';
import { navigate } from '../../../core/routing/router';

import type { Tab } from '../../../core/routing/router';

interface ReportScreenProps {
  /** Optional overrides. By default the header tabs and participant rows navigate via the shared router. */
  onNavigateTab?: (tab: Tab) => void;
  onSelectParticipant?: (id: string) => void;
  adminName?: string;
}

/**
 * Reports page. Reuses DashboardScreen for the full-viewport layout,
 * header bar and tab navigation, and only adds the styles below.
 */

const ChevronDown: React.FC = () => (
  <svg className="md-rep-chev" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 9l6 6 6-6" />
  </svg>
);

const csvCell = (v: string) => `"${v.replace(/"/g, '""')}"`;

export const ReportScreen: React.FC<ReportScreenProps> = ({
  onNavigateTab,
  onSelectParticipant,
  adminName = 'Mandlakazi',
}) => {
  const repository = usePortalRepository();
  const CHALLENGES = repository.reports.challenges;
  const PARTICIPANTS: Participant[] = repository.reports.participants;
  const [selectedChallenge, setSelectedChallenge] = useState<string>(CHALLENGES[0]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);

  // Close the dropdown on outside click or Escape
  useEffect(() => {
    if (!dropdownOpen) return;
    const onDown = (e: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(e.target as Node)) setDropdownOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropdownOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [dropdownOpen]);

  const handleSelect = (id: string) => (onSelectParticipant ? onSelectParticipant(id) : navigate('/employee-details'));

  const exportCsv = () => {
    const rows = [
      ['Rank', 'Name', 'Team', 'Points'],
      ...PARTICIPANTS.map((p, i) => [String(i + 1), p.name, p.team, p.points]),
    ];
    const csv = rows.map((r) => r.map(csvCell).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedChallenge.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-report.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardScreen activeTab="reports" onNavigateTab={onNavigateTab} adminName={adminName}>
      <div className="md-rep">

        {/* Challenge selector and export */}
        <div className="md-rep-bar">
          <div className="md-rep-select" ref={selectRef}>
            <Button
              type="button"
              className="md-rep-btn md-rep-select-btn"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              aria-haspopup="listbox"
              aria-expanded={dropdownOpen}
            >
              <span>{selectedChallenge}</span>
              <ChevronDown />
            </Button>

            {dropdownOpen && (
              <div className="md-rep-menu" role="listbox">
                {CHALLENGES.map((c) => (
                  <Button
                    key={c}
                    type="button"
                    role="option"
                    aria-selected={selectedChallenge === c}
                    className={`md-rep-btn md-rep-item${selectedChallenge === c ? ' md-selected' : ''}`}
                    onClick={() => {
                      setSelectedChallenge(c);
                      setDropdownOpen(false);
                    }}
                  >
                    {c}
                  </Button>
                ))}
              </div>
            )}
          </div>

          <Button type="button" className="md-rep-btn md-rep-export" onClick={exportCsv}>
            Export CSV
          </Button>
        </div>

        <ReportChart key={selectedChallenge} challenge={selectedChallenge} points={repository.reports.chartSeries[selectedChallenge] ?? []} />

        {/* Participants */}
        <section className="md-rep-people" aria-labelledby="report-participants-title">
          <h2 id="report-participants-title" className="md-rep-people-title">Participants</h2>
          <div className="md-list-surface" role="region" aria-label="Report participants" tabIndex={0}>
            <table className="md-list-table md-rep-table">
              <caption className="ui-sr-only">Participant rankings for {selectedChallenge}</caption>
              <thead><tr>
                <th scope="col">Rank</th><th scope="col">Employee Name</th><th scope="col">Team</th><th scope="col">Points</th><th scope="col"><span className="ui-sr-only">Actions</span></th>
              </tr></thead>
              <tbody>{PARTICIPANTS.length === 0 && <tr><td colSpan={5}><EmptyState inline title="No participants yet" description="Participants will appear here when employees join this challenge." /></td></tr>}{PARTICIPANTS.map((p, i) => (
                <tr key={p.id} className="md-list-row md-rep-participant" onClick={() => handleSelect(p.id)}>
                  <td>#{i + 1}</td>
                  <td><Button className="md-rep-participant-name" onClick={event => { event.stopPropagation(); handleSelect(p.id); }}>{p.name}</Button></td>
                  <td>{p.team}</td>
                  <td>{p.points}</td>
                  <td><Button className="md-team-open" aria-label={`View ${p.name}`} onClick={event => { event.stopPropagation(); handleSelect(p.id); }}><ChevronRight size={18} aria-hidden="true" /></Button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </section>
      </div>
    </DashboardScreen>
  );
};

export default ReportScreen;