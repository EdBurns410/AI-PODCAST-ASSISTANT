import React from 'react';
import type { UserProfile } from '../types';
import { VideoIcon, LiveIcon } from './icons';

interface SidebarProps {
  userProfile: UserProfile;
  onShowSettings: () => void;
  onViewChange: (view: 'home' | 'history' | 'profile' | 'video' | 'live') => void;
  currentView: 'home' | 'history' | 'profile' | 'orbit-detail' | 'video' | 'live';
}

const NavButton: React.FC<{
    onClick: () => void;
    isActive: boolean;
    icon: React.ReactNode;
    label: string;
}> = ({ onClick, isActive, icon, label }) => (
    <button 
        onClick={onClick} 
        className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors text-left ${
            isActive 
            ? 'bg-gray-700/60 text-white font-semibold' 
            : 'text-gray-300 hover:bg-gray-700/50 hover:text-white'
        }`}
    >
        {icon}
        <span>{label}</span>
    </button>
);

const Sidebar: React.FC<SidebarProps> = ({ userProfile, onShowSettings, onViewChange, currentView }) => {
  return (
    <aside className="w-64 bg-gray-900/70 backdrop-blur-md border-r border-gray-800 p-4 flex flex-col hidden md:flex">
      <div className="flex items-center space-x-2 mb-8 px-2">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        <h1 className="text-2xl font-bold text-white">Orbit</h1>
      </div>

      <nav className="flex-1 space-y-2">
         <NavButton
            onClick={() => onViewChange('home')}
            isActive={currentView === 'home' || currentView === 'orbit-detail'}
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>}
            label="Home"
         />
         <NavButton
            onClick={() => onViewChange('history')}
            isActive={currentView === 'history'}
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="History"
         />
         <NavButton
            onClick={() => onViewChange('profile')}
            isActive={currentView === 'profile'}
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>}
            label="My Profile"
         />
         <div className="pt-4 mt-4 border-t border-gray-700/50">
             <NavButton
                onClick={() => onViewChange('video')}
                isActive={currentView === 'video'}
                icon={<VideoIcon className="w-6 h-6" />}
                label="Video Studio"
             />
             <NavButton
                onClick={() => onViewChange('live')}
                isActive={currentView === 'live'}
                icon={<LiveIcon className="w-6 h-6" />}
                label="Live Conversation"
             />
         </div>
      </nav>

      <div className="mt-auto">
        <button onClick={onShowSettings} className="w-full flex items-center space-x-3 px-3 py-2.5 text-gray-300 hover:bg-gray-700/50 hover:text-white rounded-lg transition-colors mb-2 text-left">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="font-semibold">Settings</span>
        </button>
        <div className="border-t border-gray-700 pt-4 mt-2 px-2">
            <p className="text-lg font-semibold text-white truncate">{userProfile.name}</p>
            <p className="text-sm text-gray-400 truncate">{userProfile.email}</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;