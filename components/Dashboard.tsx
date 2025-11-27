import React, { useState, useEffect } from 'react';
import { UserProfile, Orbit, OrbitCustomization, ArticleSection } from '../types';
import { generateAudio, generateDeeperDive, processArticleSection } from '../services/geminiService';
import Settings from './Settings';
import Sidebar from './Sidebar';
import DashboardHome from './DashboardHome';
import OrbitDetailView from './OrbitDetailView';
import NewOrbitModal from './NewOrbitModal';
import ProfileView from './ProfileView';
import DeeperProfileModal from './DeeperProfileModal';
import VideoStudio from './VideoStudio';
import LiveConversation from './LiveConversation';
import Chatbot from './Chatbot';

interface DashboardProps {
  userProfile: UserProfile;
  onLogout: () => void;
  onUpdateProfile: (profile: UserProfile | ((prevState: UserProfile) => UserProfile)) => void;
  onCreateNewOrbit: (customization?: OrbitCustomization) => void;
}

type View = 'home' | 'history' | 'orbit-detail' | 'profile' | 'video' | 'live';

const Dashboard: React.FC<DashboardProps> = ({ userProfile, onLogout, onUpdateProfile, onCreateNewOrbit }) => {
  const [view, setView] = useState<View>('home');
  const [selectedOrbitId, setSelectedOrbitId] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [isNewOrbitModalOpen, setIsNewOrbitModalOpen] = useState(false);
  const [isProfilingModalOpen, setIsProfilingModalOpen] = useState(false);

  const [audioUrls, setAudioUrls] = useState<Record<string, string>>({});
  const [loadingAudio, setLoadingAudio] = useState<Record<string, boolean>>({});

  const handleSelectOrbit = (orbitId: string) => {
    setSelectedOrbitId(orbitId);
    setView('orbit-detail');
  };

  const handleUpdateAndRegenerate = (profile: UserProfile) => {
      onUpdateProfile(profile);
      setIsNewOrbitModalOpen(true);
  }

  const handleDiveDeeper = (topic: string) => {
    onUpdateProfile(prev => ({
        ...prev,
        deepDiveTopics: [...new Set([...prev.deepDiveTopics, topic])]
    }));
  };

  const handleMuteTopic = (topic: string) => {
    onUpdateProfile(prev => ({
      ...prev,
      mutedTopics: [...new Set([...(prev.mutedTopics || []), topic])]
    }));
  };

  const handleProcessArticleSection = async (orbitId: string, sectionIndex: number, action: 'summarize' | 'simplify', content: string) => {
    const result = await processArticleSection(action, content);
    
    onUpdateProfile(prev => {
        const updatedOrbits = prev.orbits.map(o => {
            if (o.id === orbitId && o.briefing) {
                const updatedArticle = [...o.briefing.article];
                const keyToUpdate = action === 'summarize' ? 'summary' : 'simplifiedContent';
                updatedArticle[sectionIndex] = { ...updatedArticle[sectionIndex], [keyToUpdate]: result };
                return { ...o, briefing: { ...o.briefing, article: updatedArticle } };
            }
            return o;
        });
        return { ...prev, orbits: updatedOrbits };
    });
  };

  const handleGenerateDeeperDive = async (orbitId: string, sectionIndex: number, section: ArticleSection) => {
    const deeperDiveContent = await generateDeeperDive(section.heading, section.content);
    
    onUpdateProfile(prev => {
        const updatedOrbits = prev.orbits.map(o => {
            if (o.id === orbitId && o.briefing) {
                const updatedArticle = [...o.briefing.article];
                updatedArticle[sectionIndex] = { ...updatedArticle[sectionIndex], deeperDiveContent };
                return { ...o, briefing: { ...o.briefing, article: updatedArticle } };
            }
            return o;
        });
        return { ...prev, orbits: updatedOrbits };
    });
  };

  useEffect(() => {
    // Pre-generate audio for completed orbits that don't have an audio URL yet
    userProfile.orbits.forEach(orbit => {
        if (orbit.status === 'completed' && orbit.briefing && !audioUrls[orbit.id] && !loadingAudio[orbit.id]) {
            const generateAndSetAudio = async () => {
                setLoadingAudio(prev => ({ ...prev, [orbit.id]: true }));
                const audioB64 = await generateAudio(orbit.briefing!.podcastScript, userProfile.preferences.voice);
                if (audioB64) {
                    setAudioUrls(prev => ({ ...prev, [orbit.id]: `data:audio/webm;base64,${audioB64}`}));
                }
                setLoadingAudio(prev => ({ ...prev, [orbit.id]: false }));
            };
            generateAndSetAudio();
        }
    });
  }, [userProfile.orbits, userProfile.preferences.voice, audioUrls, loadingAudio]);

  const selectedOrbit = userProfile.orbits.find(o => o.id === selectedOrbitId);

  const renderView = () => {
    switch (view) {
        case 'profile':
            return <ProfileView userProfile={userProfile} onUpdateProfile={onUpdateProfile} />;
        case 'video':
            return <VideoStudio />;
        case 'live':
            return <LiveConversation />;
        case 'orbit-detail':
            return selectedOrbit ? (
                <OrbitDetailView 
                    orbit={selectedOrbit} 
                    audioUrl={audioUrls[selectedOrbit.id]} 
                    isAudioLoading={loadingAudio[selectedOrbit.id]}
                    onDiveDeeper={handleDiveDeeper}
                    onMuteTopic={handleMuteTopic}
                    onGenerateDeeperDive={handleGenerateDeeperDive}
                    onProcessArticleSection={handleProcessArticleSection}
                />
            ) : <DashboardHome userProfile={userProfile} onSelectOrbit={handleSelectOrbit} onOpenNewOrbitModal={() => setIsNewOrbitModalOpen(true)} onUpdateProfile={onUpdateProfile} onStartDeeperProfiling={() => setIsProfilingModalOpen(true)} />;
        case 'home':
        default:
            return <DashboardHome userProfile={userProfile} onSelectOrbit={handleSelectOrbit} onOpenNewOrbitModal={() => setIsNewOrbitModalOpen(true)} onUpdateProfile={onUpdateProfile} onStartDeeperProfiling={() => setIsProfilingModalOpen(true)} />;
    }
  }

  return (
    <div className="flex h-screen bg-gray-900/50">
      <Sidebar 
          userProfile={userProfile} 
          onShowSettings={() => setShowSettings(true)} 
          onViewChange={setView} 
          currentView={view}
      />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 relative">
        {renderView()}
      </main>
      {showSettings && <Settings userProfile={userProfile} onUpdateProfile={onUpdateProfile} onUpdateAndRegenerate={handleUpdateAndRegenerate} onClose={() => setShowSettings(false)} onLogout={onLogout} />}
      {isNewOrbitModalOpen && <NewOrbitModal userProfile={userProfile} onClose={() => setIsNewOrbitModalOpen(false)} onGenerate={onCreateNewOrbit} />}
      {isProfilingModalOpen && <DeeperProfileModal userProfile={userProfile} onUpdateProfile={onUpdateProfile} onClose={() => setIsProfilingModalOpen(false)} />}
      <Chatbot userProfile={userProfile} />
    </div>
  );
};

export default Dashboard;