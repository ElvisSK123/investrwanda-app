import React, { useState, Component } from 'react';
import { DashboardTab } from './types';

import Layout from './components/Layout';
import ListingsView from './components/ListingsView';
import MembersView from './components/MembersView';
import AnalyticsView from './components/AnalyticsView';
import CreateListingView from './components/CreateListingView';
import ProfileView from './components/ProfileView';
import OrganisationsView from './components/OrganisationsView';
import SettingsView from './components/SettingsView';

// Admin Views
import UsersView from './components/UsersView';
import MeetingsView from './components/MeetingsView';
import MessagesView from './components/MessagesView';

// Error Boundary to catch render crashes in tab content
interface ErrorBoundaryState { hasError: boolean; error: string }
class TabErrorBoundary extends Component<{ children: React.ReactNode; tabKey: string }, ErrorBoundaryState> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: '' };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message };
  }
  componentDidUpdate(prevProps: any) {
    // Reset error when tab changes
    if (prevProps.tabKey !== this.props.tabKey) {
      this.setState({ hasError: false, error: '' });
    }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 text-center">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 max-w-lg mx-auto">
            <h2 className="text-lg font-bold text-red-700 mb-2">Something went wrong</h2>
            <p className="text-red-600 text-sm font-mono">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-bold hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const FounderDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<DashboardTab>('listings');
  const [navData, setNavData] = useState<any>(null);

  const handleNavigate = (tab: string, data?: any) => {
    console.log('[Dashboard] navigating to tab:', tab, 'data:', data);
    setNavData(data || null);
    setActiveTab(tab as DashboardTab);
  };

  const handleSetActiveTab = (tab: DashboardTab) => {
    console.log('[Dashboard] setActiveTab called with:', tab);
    setNavData(null);
    setActiveTab(tab);
  };

  const renderContent = () => {
    console.log('[Dashboard] renderContent, activeTab:', activeTab);
    switch (activeTab) {
      case 'listings':
        return <ListingsView onNavigate={handleNavigate} />;
      case 'members':
        return <MembersView />;
      case 'analytics':
        return <AnalyticsView />;
      case 'create':
        return (
          <CreateListingView
            onBack={() => { setNavData(null); setActiveTab('listings'); }}
            editListing={navData?.editListing}
          />
        );
      case 'profile':
        return <ProfileView />;
      case 'organisations':
        return <OrganisationsView />;
      case 'settings':
        return <SettingsView />;
      case 'users':
        return <UsersView />;
      case 'meetings':
        return <MeetingsView />;
      case 'messages':
        return <MessagesView />;
      default:
        return <ListingsView onNavigate={handleNavigate} />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={handleSetActiveTab}>
      <TabErrorBoundary tabKey={activeTab}>
        {renderContent()}
      </TabErrorBoundary>
    </Layout>
  );
};

export default FounderDashboard;
