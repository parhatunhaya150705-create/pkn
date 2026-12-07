import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/layout/AppShell';
import { TeacherPanel } from './components/layout/TeacherPanel';
import { SoundSettingsModal } from './components/layout/SoundSettingsModal';
import { CoverPage } from './pages/CoverPage';
import { MapPage } from './pages/MapPage';
import { StoryPage } from './pages/StoryPage';
import { RulesPage } from './pages/RulesPage';
import { ImportancePage } from './pages/ImportancePage';
import { BenefitsPage } from './pages/BenefitsPage';
import { ConsequencesPage } from './pages/ConsequencesPage';
import { ExamplesPage } from './pages/ExamplesPage';
import { SortGamePage } from './pages/SortGamePage';
import { MatchingGamePage } from './pages/MatchingGamePage';
import { AdventureGamePage } from './pages/AdventureGamePage';
import { QuizPage } from './pages/QuizPage';
import { ReflectionPage } from './pages/ReflectionPage';
import { CertificatePage } from './pages/CertificatePage';

const PageRouter: React.FC = () => {
  const { currentPage } = useApp();

  switch (currentPage) {
    case 'cover':
      return <CoverPage />;
    case 'map':
      return <MapPage />;
    case 'story':
      return <StoryPage />;
    case 'rules':
      return <RulesPage />;
    case 'importance':
      return <ImportancePage />;
    case 'benefits':
      return <BenefitsPage />;
    case 'consequences':
      return <ConsequencesPage />;
    case 'examples':
      return <ExamplesPage />;
    case 'sort-game':
      return <SortGamePage />;
    case 'matching-game':
      return <MatchingGamePage />;
    case 'adventure-game':
      return <AdventureGamePage />;
    case 'quiz':
      return <QuizPage />;
    case 'reflection':
      return <ReflectionPage />;
    case 'certificate':
      return <CertificatePage />;
    default:
      return <CoverPage />;
  }
};

export default function App() {
  return (
    <AppProvider>
      <AppShell>
        <PageRouter />
      </AppShell>
      <TeacherPanel />
      <SoundSettingsModal />
    </AppProvider>
  );
}
