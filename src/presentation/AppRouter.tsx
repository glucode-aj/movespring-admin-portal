import React from 'react';
import SignInScreen from './screens/auth/sign-in';
import SignUpScreen from './screens/auth/sign-up';
import DashboardScreen from './screens/dashboard/dashboard';
import EmployeesScreen from './screens/employees/employees';
import EmployeeEmptyStateScreen from './screens/employees/employeeemptystate';
import EmployeeDetailsScreen from './screens/employees/employeedetailsscreen';
import TeamActivityScreen from './screens/employees/teamactivityscreen';
import AddEmployeeForm from './screens/employees/addemployeescreen';
import ReportScreen from './screens/reports/reports';
import ActivityReviewForm from './screens/employees/activityreviewscreen';
import ChallengesScreen from './screens/challenges/challenges';
import AddChallengeForm from './screens/challenges/addchallengeform';
import { navigate, useRoute } from '../core/routing/router';
import { usePortalRepository } from './PortalDataProvider';

/** Renders whichever screen matches the current URL hash. Each screen handles its own navigation. */
export const AppRouter: React.FC = () => {
  const route = useRoute();
  const repository = usePortalRepository();

  switch (route) {
    case '/signup':
      return <SignUpScreen key={route} />;
    case '/dashboard':
      return <DashboardScreen key={route} activeTab="overview" />;
    case '/employees':
      return <EmployeesScreen key={route} />;
    case '/add-employee':
      return <AddEmployeeForm key={route} />;
    case '/challenges':
      return <ChallengesScreen key={route} />;
    case '/edit-challenge':
      return <AddChallengeForm key={window.location.hash} challengeId={new URLSearchParams(window.location.hash.split('?')[1]).get('id') ?? ''} />;
    case '/add-challenge':
      return <AddChallengeForm key={route} />;
    case '/activity-review':
      return <ActivityReviewForm key={route} />;
    case '/employee-details':
      return <EmployeeDetailsScreen key={route} />;
    case '/team-activity': {
      const params = new URLSearchParams(window.location.hash.split('?')[1]);
      const team = repository.dashboard.activeChallenge.topTeams.find(team => team.id === params.get('id'));
      const fromDashboard = params.get('from') === 'dashboard';
      return <TeamActivityScreen key={window.location.hash} teamName={team?.name}
        onBack={fromDashboard ? () => navigate('/dashboard') : undefined}
        backLabel={fromDashboard ? 'Back to Dashboard' : undefined} />;
    }
    case '/employees-empty':
      return <EmployeeEmptyStateScreen key={route} />;
    case '/reports':
      return <ReportScreen key={route} />;
    case '/signin':
    default:
      return <SignInScreen key={route} />;
  }
};

export default AppRouter;
