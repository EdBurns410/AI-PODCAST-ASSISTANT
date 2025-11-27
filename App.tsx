import React, { useState, useEffect, useCallback } from 'react';
import { UserProfile, Orbit, OrbitCustomization, CurrentUser, OnboardingData } from './types';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import { LoadingSpinner } from './components/LoadingSpinner';
import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import { generateBriefing, generateTasks } from './services/geminiService';
import authService from './services/authService';

// Helper function to strip image data from orbits for storage to prevent exceeding localStorage quota.
const sanitizeProfileForStorage = (profile: UserProfile): UserProfile => {
    const sanitizedOrbits = profile.orbits.map(orbit => {
        if (!orbit.briefing?.article) return orbit;

        // Only remap if necessary to avoid creating new objects needlessly.
        const needsSanitizing = orbit.briefing.article.some(s => s.hasOwnProperty('imageBase64'));
        if (!needsSanitizing) return orbit;

        return {
            ...orbit,
            briefing: {
                ...orbit.briefing,
                article: orbit.briefing.article.map(section => {
                    // This destructuring effectively removes 'imageBase64' from the new object.
                    const { imageBase64, ...rest } = section;
                    return rest;
                })
            }
        };
    });
    return { ...profile, orbits: sanitizedOrbits };
};


const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  
  const [appState, setAppState] = useState<'loading' | 'landing' | 'auth' | 'onboarding' | 'dashboard'>('loading');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [onboardingData, setOnboardingData] = useState<OnboardingData | null>(null);

  useEffect(() => {
    const checkSession = async () => {
      const sessionUser = authService.getCurrentUser();
      if (sessionUser) {
        const profile = await authService.getUserProfile(sessionUser.email);
        setCurrentUser(sessionUser);
        setUserProfile(profile);
      }
      // Give a little time for the loading animation
      setTimeout(() => {
        setAppState(sessionUser && authService.getUserProfile(sessionUser.email) ? 'dashboard' : 'landing');
      }, 1500);
    };

    checkSession();
  }, []);

  const generateAndStoreOrbit = useCallback(async (profile: UserProfile, orbitId: string, customization?: OrbitCustomization) => {
    try {
      const briefingContent = await generateBriefing(profile, customization);
      const tasks = await generateTasks(profile, briefingContent.article);

      const finalOrbit: Orbit = {
        id: orbitId,
        generatedAt: new Date().toISOString(),
        status: 'completed',
        briefing: { ...briefingContent, tasks },
        customization: customization || null,
      };

      // This function updates the profile state. It will be the base for both display and storage.
      const getUpdatedProfile = (prevProfile: UserProfile, newOrbit: Orbit): UserProfile => {
        const newHistory = [...new Set([...(briefingContent.keyTopics || []), ...prevProfile.topicHistory])].slice(0, 20);
        const updatedOrbits = prevProfile.orbits.map(o => o.id === orbitId ? newOrbit : o);
        return { ...prevProfile, orbits: updatedOrbits, topicHistory: newHistory };
      };
      
      // Update React state with the full orbit object (including images) for immediate display.
      setUserProfile(prev => prev ? getUpdatedProfile(prev, finalOrbit) : null);

      // Create an updater function for localStorage that applies the same logic and then sanitizes.
      const updateStorageFn = (prevProfile: UserProfile | null): UserProfile | null => {
          if (!prevProfile) return null;
          const updatedProfileWithImages = getUpdatedProfile(prevProfile, finalOrbit);
          return sanitizeProfileForStorage(updatedProfileWithImages);
      };

      await authService.updateUserProfile(profile.email, updateStorageFn);

    } catch (error) {
      console.error("Failed to generate orbit:", error);
      const updateFn = (prevProfile: UserProfile | null) => {
        if (!prevProfile) return null;
        const updatedOrbits = prevProfile.orbits.map((o): Orbit => o.id === orbitId ? { ...o, status: 'failed' } : o);
        return { ...prevProfile, orbits: updatedOrbits };
      };
      setUserProfile(updateFn);
      if (profile) await authService.updateUserProfile(profile.email, updateFn);
    }
  }, []);

  const handleStartOnboarding = () => setAppState('onboarding');
  const handleStartLogin = () => {
    setAuthMode('login');
    setOnboardingData(null);
    setAppState('auth');
  };

  const handleSignUp = async (credentials: { email: string; pass: string }, onboardData: OnboardingData) => {
    const { user, error } = await authService.signUp(credentials, onboardData);
    if (error || !user) {
      return error || "An unknown error occurred.";
    }

    const firstOrbitId = crypto.randomUUID();
    const newProfile: UserProfile = {
      ...onboardData,
      email: credentials.email,
      orbits: [{
        id: firstOrbitId,
        generatedAt: new Date().toISOString(),
        status: 'generating',
        briefing: null,
        customization: null,
      }],
      deepDiveTopics: [],
      mutedTopics: [],
      settings: { emailIntegration: false },
      memory: [],
      topicHistory: [],
      personalDetails: {}
    };
    
    await authService.createUserProfile(newProfile);
    setUserProfile(newProfile);
    setCurrentUser(user);

    setAppState('dashboard'); 
    generateAndStoreOrbit(newProfile, firstOrbitId);
    
    return null;
  };

  const handleLogin = async (credentials: { email: string; pass: string }) => {
    const { user, error } = await authService.login(credentials);
    if (error || !user) {
      return error || "An unknown error occurred.";
    }
    
    const profile = await authService.getUserProfile(user.email);
    setCurrentUser(user);
    setUserProfile(profile);
    setAppState('dashboard');
    return null;
  };

  const handleLogout = async () => {
    await authService.logout();
    setCurrentUser(null);
    setUserProfile(null);
    setAppState('landing');
  };

  const handleOnboardingComplete = (data: OnboardingData) => {
    setOnboardingData(data);
    setAuthMode('signup');
    setAppState('auth');
  };
  
  const handleUpdateProfile = async (updatedProfile: UserProfile | ((prevState: UserProfile) => UserProfile)) => {
    if (!currentUser) return;

    let newProfile: UserProfile | null = null;
    if (typeof updatedProfile === 'function') {
        setUserProfile(prev => {
            if (!prev) return null;
            newProfile = updatedProfile(prev);
            return newProfile;
        });
    } else {
        newProfile = updatedProfile;
        setUserProfile(newProfile);
    }

    if (newProfile) {
        await authService.updateUserProfile(currentUser.email, sanitizeProfileForStorage(newProfile));
    }
  };


  const handleCreateNewOrbit = (customization?: OrbitCustomization) => {
    if (!userProfile) return;
    const newOrbitId = crypto.randomUUID();
    const newOrbit: Orbit = { id: newOrbitId, generatedAt: new Date().toISOString(), status: 'generating', briefing: null, customization: customization || null };
    
    const profileWithPlaceholder: UserProfile = {
      ...userProfile,
      orbits: [newOrbit, ...userProfile.orbits],
    };

    setUserProfile(profileWithPlaceholder);
    authService.updateUserProfile(userProfile.email, sanitizeProfileForStorage(profileWithPlaceholder));

    generateAndStoreOrbit(profileWithPlaceholder, newOrbitId, customization);
  }

  const renderContent = () => {
    switch (appState) {
      case 'loading':
        return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900">
            <div className="flex items-center space-x-4 mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-indigo-400 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <h1 className="text-4xl font-bold text-white">Orbit</h1>
            </div>
            <LoadingSpinner />
            <p className="mt-4 text-gray-400">Personalizing your universe...</p>
          </div>
        );
      case 'landing':
        return <LandingPage onSignUpClick={handleStartOnboarding} onLoginClick={handleStartLogin} />;
      case 'auth':
        return <AuthPage key={authMode} mode={authMode} onLogin={handleLogin} onSignUp={handleSignUp} onboardingData={onboardingData} />;
      case 'onboarding':
        return <Onboarding onComplete={handleOnboardingComplete} />;
      case 'dashboard':
        return userProfile && <Dashboard userProfile={userProfile} onLogout={handleLogout} onUpdateProfile={handleUpdateProfile} onCreateNewOrbit={handleCreateNewOrbit} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-indigo-900/50 text-gray-100 relative">
      {renderContent()}
    </div>
  );
};

export default App;
