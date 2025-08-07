import React, { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import StudyTracker from './components/StudyTracker';
import HealthTracker from './components/HealthTracker';
import DisciplineTracker from './components/DisciplineTracker';
import SleepTracker from './components/SleepTracker';
import Settings from './components/Settings';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderActiveComponent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'study':
        return <StudyTracker />;
      case 'health':
        return <HealthTracker />;
      case 'discipline':
        return <DisciplineTracker />;
      case 'sleep':
        return <SleepTracker />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderActiveComponent()}
    </Layout>
  );
}

export default App;