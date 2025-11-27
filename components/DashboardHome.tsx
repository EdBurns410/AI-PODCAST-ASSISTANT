import React, { useState } from 'react';
import type { UserProfile, Orbit, UserMemory } from '../types';
import { LoadingSpinner } from './LoadingSpinner';

interface DashboardHomeProps {
  userProfile: UserProfile;
  onSelectOrbit: (orbitId: string) => void;
  onOpenNewOrbitModal: () => void;
  onUpdateProfile: (updater: (profile: UserProfile) => UserProfile) => void;
  onStartDeeperProfiling: () => void;
}

const OrbitCard: React.FC<{ orbit: Orbit, onSelect: () => void }> = ({ orbit, onSelect }) => {
    const title = orbit.customization?.customTopic 
      ? `Focused on: ${orbit.customization.customTopic}`
      : orbit.briefing?.article[0]?.heading ?? 'Today\'s Orbit';

    return (
        <button onClick={onSelect} disabled={orbit.status !== 'completed'} className="w-full text-left p-4 bg-gray-800 hover:bg-gray-700/50 border border-gray-700 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-wait">
            <div className="flex justify-between items-center">
                <div className="flex-1 min-w-0">
                     <p className="text-lg font-semibold text-white truncate">{orbit.status === 'completed' ? title : `Generating Orbit...`}</p>
                     <p className="text-sm text-gray-400">{new Date(orbit.generatedAt).toLocaleString()}</p>
                </div>
                {orbit.status === 'generating' && <LoadingSpinner />}
                {orbit.status === 'completed' && <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" /></svg>}
                {orbit.status === 'failed' && <span className="text-xs text-red-400 font-semibold">Failed</span>}
            </div>
        </button>
    )
}

const DailyQuestionCard: React.FC<{ onUpdateProfile: DashboardHomeProps['onUpdateProfile'], onStartDeeperProfiling: () => void }> = ({ onUpdateProfile, onStartDeeperProfiling }) => {
    const questions = [
        "What's one stock or company you're currently watching and why?",
        "Which industry are you most interested in learning about this week?",
        "What's a personal or professional skill you're trying to develop right now?",
        "Is there a geopolitical event you're following closely?",
    ];
    const question = questions[new Date().getDate() % questions.length];

    const [answer, setAnswer] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = () => {
        if (!answer.trim()) return;

        const newMemory: UserMemory = {
            id: crypto.randomUUID(),
            question,
            answer,
            timestamp: new Date().toISOString()
        };

        onUpdateProfile(prevProfile => ({
            ...prevProfile,
            memory: [...(prevProfile.memory || []), newMemory]
        }));
        
        setAnswer('');
        setSubmitted(true);
        setTimeout(() => {
            setSubmitted(false);
            onStartDeeperProfiling();
        }, 1500);
    }

    return (
        <div className="bg-indigo-900/30 p-6 rounded-lg border border-indigo-700/50 flex flex-col">
            <h3 className="text-lg font-semibold text-indigo-200 mb-2">Help Orbit Learn</h3>
            <p className="text-indigo-300/80 mb-4 flex-grow">{question}</p>
            {submitted ? (
                 <div className="text-center py-4 text-green-300 font-semibold flex items-center justify-center space-x-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                    <span>Thanks! I'll remember that.</span>
                 </div>
            ) : (
                <div className="flex space-x-2">
                    <input 
                        type="text" 
                        placeholder="Your answer..." 
                        value={answer}
                        onChange={(e) => setAnswer(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                        className="flex-grow w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition" 
                    />
                    <button onClick={handleSubmit} className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 px-4 rounded-lg transition-colors">
                        Save
                    </button>
                </div>
            )}
        </div>
    )
}

const DashboardHome: React.FC<DashboardHomeProps> = ({ userProfile, onSelectOrbit, onOpenNewOrbitModal, onUpdateProfile, onStartDeeperProfiling }) => {
  const recentOrbits = userProfile.orbits.slice(0, 5);

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-4xl font-bold text-white mb-2">Welcome back, {userProfile.name}.</h1>
      <p className="text-lg text-gray-400 mb-8">Ready to start your day with clarity and focus?</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-gray-800/50 p-6 rounded-lg border border-gray-700 flex flex-col items-start justify-center">
            <h2 className="text-2xl font-bold mb-4">Create a new Orbit</h2>
            <p className="text-gray-400 mb-6 flex-grow">Generate a fresh, personalized briefing based on your latest interests and goals. Focus on a specific topic if you like.</p>
            <button onClick={onOpenNewOrbitModal} className="w-full bg-indigo-600 text-white font-bold py-3 px-6 rounded-lg text-lg hover:bg-indigo-500 transition-transform transform hover:scale-105 shadow-lg">
                Generate Now
            </button>
        </div>
        <DailyQuestionCard onUpdateProfile={onUpdateProfile} onStartDeeperProfiling={onStartDeeperProfiling} />
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-4">Recent Orbits</h2>
        {recentOrbits.length > 0 ? (
            <div className="space-y-3">
                {recentOrbits.map(orbit => (
                    <OrbitCard key={orbit.id} orbit={orbit} onSelect={() => onSelectOrbit(orbit.id)} />
                ))}
            </div>
        ) : (
            <div className="text-center py-12 bg-gray-800/30 rounded-lg border-2 border-dashed border-gray-700">
                <p className="text-gray-400">Your first Orbit is generating!</p>
                <p className="text-gray-500 text-sm">It will appear here once it's ready.</p>
            </div>
        )}
      </div>

    </div>
  );
};

export default DashboardHome;