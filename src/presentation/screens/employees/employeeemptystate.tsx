import { Button } from '../../ui/Button';
import { EmptyState } from '../../ui/EmptyState';
import React from 'react';
import DashboardScreen from '../dashboard/dashboard';
import { navigate } from '../../../core/routing/router';

import type { Tab } from '../../../core/routing/router';

interface EmployeeEmptyStateScreenProps {
  /** Optional override. By default the header tabs navigate via the shared router. */
  onNavigateTab?: (tab: Tab) => void;
  onInviteFirstEmployee?: () => void;
  adminName?: string;
}

/**
 * Empty state for the Employees page. Reuses DashboardScreen for the full-viewport
 * layout, header bar and tab navigation, and only adds the styles below.
 */

export const EmployeeEmptyStateScreen: React.FC<EmployeeEmptyStateScreenProps> = ({
  onNavigateTab,
  onInviteFirstEmployee,
  adminName = 'Mandlakazi',
}) => (
  <DashboardScreen activeTab="employees" onNavigateTab={onNavigateTab} adminName={adminName}>
    <EmptyState
      title="No employees yet"
      description="Invite your first employee to start building your company directory."
      action={<Button variant="primary" className="md-empty-state-cta" onClick={onInviteFirstEmployee ?? (() => navigate('/add-employee'))}>Invite First Employee <span aria-hidden="true">→</span></Button>}
    />
  </DashboardScreen>
);

export default EmployeeEmptyStateScreen;