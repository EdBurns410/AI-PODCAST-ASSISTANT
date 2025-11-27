import React, { useState, useEffect } from 'react';
// FIX: Import OnboardingData from types.ts to ensure type consistency across the app.
import type { OnboardingData } from '../types';
import { LoadingSpinner } from './LoadingSpinner';

interface OnboardingProps {
  onComplete: (profile: OnboardingData) => void;
}

const interestsOptions = {
    'Tech & Science': ['AI & Machine Learning', 'Software Development', 'Startups', 'Space Exploration', 'Biotechnology', 'Gadgets'],
    'Finance & Business': ['Stock Markets', 'Cryptocurrency', 'Venture Capital', 'Macroeconomics', 'Personal Finance', 'Entrepreneurship'],
    'Hobbies & Lifestyle': ['Video Games', 'Health & Fitness', 'Music', 'Photography', 'Cooking', 'Travel', 'Hiking'],
    'Culture & News': ['World News', 'Politics', 'Art & Design', 'Movies & TV', 'Books', 'History']
};

const subInterestsOptions: { [key: string]: { type: 'tags' | 'input', prompt: string, options?: string[] } } = {
    // Tech & Science
    'AI & Machine Learning': { type: 'tags', prompt: 'What in AI/ML fascinates you?', options: ['Large Language Models', 'Generative AI', 'AI Ethics', 'Computer Vision', 'Robotics'] },
    'Software Development': { type: 'tags', prompt: 'What areas of software development are you into?', options: ['Web Development', 'Mobile Development', 'Game Development', 'DevOps', 'Cybersecurity'] },
    'Startups': { type: 'tags', prompt: 'What about startups interests you?', options: ['Fundraising News', 'Founder Stories', 'Product Launches', 'Market Analysis', 'Unicorns'] },
    'Space Exploration': { type: 'tags', prompt: 'What in space gets you excited?', options: ['New Discoveries', 'Future Missions', 'Satellites & Comms', 'UAPs/UFOs', 'NASA News', 'SpaceX News', 'Rocket Launches'] },
    'Biotechnology': { type: 'tags', prompt: 'What in biotech are you following?', options: ['Gene Editing (CRISPR)', 'Pharmaceuticals', 'Longevity Research', 'Synthetic Biology', 'Medical Devices'] },
    'Gadgets': { type: 'tags', prompt: 'Which gadget categories do you follow?', options: ['Smartphones', 'Laptops & PCs', 'Wearables', 'Smart Home', 'Audio/Video Gear'] },
    // Finance & Business
    'Stock Markets': { type: 'input', prompt: 'List any specific stocks, funds, or ETFs you follow (e.g., TSLA, VOO, ARKK).' },
    'Cryptocurrency': { type: 'input', prompt: 'Which cryptocurrencies or projects are on your radar? (e.g., BTC, ETH, Solana).' },
    'Venture Capital': { type: 'tags', prompt: 'What in VC are you interested in?', options: ['New Funds', 'Investment Trends', 'Deal Analysis', 'LP Insights', 'Emerging Managers'] },
    'Macroeconomics': { type: 'tags', prompt: 'What macroeconomic topics do you track?', options: ['Interest Rates', 'Inflation', 'Global Trade', 'Employment Data', 'Central Bank Policies'] },
    'Personal Finance': { type: 'tags', prompt: 'What\'s your focus in personal finance?', options: ['Investing', 'Retirement Planning', 'Budgeting', 'Real Estate', 'Credit & Debt'] },
    'Entrepreneurship': { type: 'tags', prompt: 'What aspects of entrepreneurship interest you?', options: ['Bootstrapping', 'Growth Hacking', 'Leadership', 'Scaling', 'Exit Strategies'] },
    // Hobbies & Lifestyle
    'Video Games': { type: 'tags', prompt: 'What kind of gaming news do you follow?', options: ['New Releases', 'Esports', 'Indie Games', 'Specific Studios', 'Gaming Hardware'] },
    'Health & Fitness': { type: 'tags', prompt: 'What are your health & fitness interests?', options: ['Nutrition', 'Weightlifting', 'Cardio & Endurance', 'Wearable Tech', 'Mental Wellness'] },
    'Music': { type: 'input', prompt: 'Any specific artists, genres, or scenes you follow?' },
    'Photography': { type: 'tags', prompt: 'What in photography interests you?', options: ['Gear Reviews', 'Techniques', 'Photojournalism', 'Fine Art', 'Famous Photographers'] },
    'Cooking': { type: 'tags', prompt: 'What kind of cooking content do you enjoy?', options: ['Recipes', 'Restaurant News', 'Cooking Science', 'Specific Cuisines', 'Chef Profiles'] },
    'Travel': { type: 'tags', prompt: 'What about travel excites you?', options: ['Budget Travel', 'Luxury Travel', 'Adventure Travel', 'Cultural Immersion', 'Travel Industry News'] },
    'Hiking': { type: 'tags', prompt: 'What do you look for in hiking content?', options: ['Trail Guides', 'Gear Reviews', 'National Parks', 'Conservation News', 'Thru-Hiking'] },
    // Culture & News
    'World News': { type: 'tags', prompt: 'Any specific regions or topics you focus on?', options: ['Geopolitics', 'Humanitarian Issues', 'Environmental News', 'Science & Tech News', 'Business News'] },
    'Politics': { type: 'input', prompt: 'Are there specific political topics, regions, or figures you want to follow? (e.g., US Elections, EU Policy)' },
    'Art & Design': { type: 'tags', prompt: 'What in art and design captures your attention?', options: ['Contemporary Art', 'Architecture', 'Digital Art', 'Fashion', 'Graphic Design'] },
    'Movies & TV': { type: 'input', prompt: 'Any specific shows, movies, actors, or directors you follow?' },
    'Books': { type: 'input', prompt: 'What genres or authors are you currently into?' },
    'History': { type: 'tags', prompt: 'Which historical periods or topics are you interested in?', options: ['Ancient History', 'Medieval History', 'Modern History', 'Military History', 'Cultural History'] }
};


const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState<OnboardingData>({
    name: '',
    interests: [],
    detailedInterests: '',
    location: '',
    goals: { money: '', life: '' },
    preferences: { length: 'medium', tone: 'neutral', audioVsReading: 50, voice: 'Kore' },
    schedule: { enabled: false, frequency: 'weekdays', time: '07:00' },
  });
  const [detailedInterests, setDetailedInterests] = useState<{ [category: string]: string[] | string }>({});

  useEffect(() => {
    if (step === 3) {
      const interestsToDetail = profile.interests.filter(i => i in subInterestsOptions);
      if (interestsToDetail.length === 0) {
        setStep(s => s + 1);
      }
    }
  }, [step, profile.interests]);

  const formatDetailedInterests = (details: { [category: string]: string[] | string }): string => {
      return Object.entries(details)
          .map(([category, value]) => {
              if (Array.isArray(value) && value.length > 0) {
                  return `${category}: ${value.join(', ')}`;
              }
              if (typeof value === 'string' && value.trim()) {
                  return `${category}: ${value.trim()}`;
              }
              return null;
          })
          .filter(Boolean)
          .join('. ');
  };

  const handleNext = () => {
    if (step === 3) {
      setProfile(p => ({ ...p, detailedInterests: formatDetailedInterests(detailedInterests) + (p.detailedInterests ? '. ' + p.detailedInterests : '') }));
    }
    setStep(s => s + 1);
  };
  const handleBack = () => setStep(s => s - 1);

  const handleInterestToggle = (interest: string) => {
    setProfile(p => ({
      ...p,
      interests: p.interests.includes(interest)
        ? p.interests.filter(i => i !== interest)
        : [...p.interests, interest],
    }));
  };
  
  const handleDetailedInterestTagToggle = (category: string, tag: string) => {
    setDetailedInterests(prev => {
      const current = prev[category] || [];
      if (!Array.isArray(current)) return prev;

      const newTags = current.includes(tag)
        ? current.filter(t => t !== tag)
        : [...current, tag];
      
      return { ...prev, [category]: newTags };
    });
  };

  const handleDetailedInterestInputChange = (category: string, value: string) => {
    setDetailedInterests(prev => ({ ...prev, [category]: value }));
  };

  const isNextDisabled = () => {
    switch (step) {
      case 1: return !profile.name;
      case 2: return profile.interests.length < 3;
      case 3: return false;
      case 4: return !profile.goals.money || !profile.goals.life;
      case 5: return !profile.location;
      default: return false;
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div>
            <h2 className="text-3xl font-bold mb-2 text-white">Welcome to Orbit! What should we call you?</h2>
            <p className="text-gray-400 mb-6">Let's get your personalized AI companion set up.</p>
            <input 
                type="text" 
                placeholder="Enter your name" 
                value={profile.name} 
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition" />
          </div>
        );
      case 2:
        return (
          <div>
            <h2 className="text-3xl font-bold mb-2 text-white">What are you passionate about, {profile.name}?</h2>
            <p className="text-gray-400 mb-6">Select at least 3 interests. This helps us find content you'll love.</p>
            <div className="space-y-4">
              {Object.entries(interestsOptions).map(([category, options]) => (
                <div key={category}>
                    <h3 className="text-lg font-semibold text-indigo-300 mb-2">{category}</h3>
                    <div className="flex flex-wrap gap-3">
                        {options.map(interest => (
                            <button key={interest} onClick={() => handleInterestToggle(interest)}
                            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${profile.interests.includes(interest) ? 'bg-indigo-500 text-white shadow-lg' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>
                            {interest}
                            </button>
                        ))}
                    </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 3:
        const interestsToDetail = profile.interests.filter(i => i in subInterestsOptions);
        if (interestsToDetail.length === 0) {
          return <div className="min-h-[300px] flex items-center justify-center"><LoadingSpinner /></div>;
        }
        return (
          <div>
            <h2 className="text-3xl font-bold mb-2 text-white">Let's refine your interests...</h2>
            <p className="text-gray-400 mb-6">This is optional, but helps us tailor your content even more. You can skip any you're not sure about.</p>
            <div className="space-y-6 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
              {interestsToDetail.map(interest => {
                const config = subInterestsOptions[interest];
                if (!config) return null;
                return (
                  <div key={interest}>
                    <h3 className="text-lg font-semibold text-indigo-300 mb-3">{config.prompt}</h3>
                    {config.type === 'tags' && config.options && (
                      <div className="flex flex-wrap gap-3">
                        {config.options.map(option => {
                            const selected = (detailedInterests[interest] as string[] || []).includes(option);
                            return (
                               <button key={option} onClick={() => handleDetailedInterestTagToggle(interest, option)}
                                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${selected ? 'bg-indigo-500 text-white shadow-lg' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>
                                {option}
                               </button>
                            );
                        })}
                      </div>
                    )}
                    {config.type === 'input' && (
                      <input 
                        type="text"
                        placeholder="Type here..."
                        value={(detailedInterests[interest] as string) || ''}
                        onChange={(e) => handleDetailedInterestInputChange(interest, e.target.value)}
                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
                      />
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        );
      case 4:
        return (
          <div>
            <h2 className="text-3xl font-bold mb-2 text-white">What are your goals?</h2>
            <p className="text-gray-400 mb-6">Tell us what you're working towards.</p>
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">What is your number one money goal this year?</label>
                    <input type="text" placeholder="e.g., Save for a down payment" value={profile.goals.money} onChange={(e) => setProfile({ ...profile, goals: { ...profile.goals, money: e.target.value } })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">If you had 3 hours free on a Sunday, what would you do?</label>
                    <input type="text" placeholder="e.g., Learn a new skill, go for a hike" value={profile.goals.life} onChange={(e) => setProfile({ ...profile, goals: { ...profile.goals, life: e.target.value } })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition" />
                </div>
            </div>
          </div>
        );
      case 5:
          return (
            <div>
              <h2 className="text-3xl font-bold mb-2 text-white">Where are you based?</h2>
              <p className="text-gray-400 mb-6">Providing your location helps us find relevant local news and events.</p>
              <input type="text" placeholder="e.g., London, UK" value={profile.location} onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition" />
            </div>
          );
      case 6:
        return (
          <div>
            <h2 className="text-3xl font-bold mb-2 text-white">Fine-tune your briefing</h2>
            <p className="text-gray-400 mb-6">Set your content preferences.</p>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Briefing Length</label>
                <div className="flex gap-3">
                  {(['short', 'medium', 'deep'] as const).map(len => (
                    <button key={len} onClick={() => setProfile({ ...profile, preferences: { ...profile.preferences, length: len } })} className={`capitalize px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 w-full ${profile.preferences.length === len ? 'bg-indigo-500 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>{len}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Tone</label>
                <div className="flex gap-3">
                    {(['playful', 'neutral', 'serious'] as const).map(tone => (
                        <button key={tone} onClick={() => setProfile({ ...profile, preferences: { ...profile.preferences, tone } })} className={`capitalize px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 w-full ${profile.preferences.tone === tone ? 'bg-indigo-500 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>{tone}</button>
                    ))}
                </div>
              </div>
            </div>
          </div>
        );
      default: return null;
    }
  };

  const totalSteps = 6;

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
       <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 8px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #374151; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #4f46e5; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #4338ca; }
      `}</style>
      <div className="w-full max-w-2xl bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-8 shadow-2xl">
        <div className="mb-6">
          <div className="w-full bg-gray-700 rounded-full h-1.5">
            <div className="bg-indigo-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${(step / totalSteps) * 100}%` }}></div>
          </div>
        </div>
        <div className="min-h-[450px]">{renderStep()}</div>
        <div className="flex justify-between items-center mt-8">
          {step > 1 ? (
            <button onClick={handleBack} className="px-6 py-2 rounded-lg text-gray-300 font-semibold hover:bg-gray-700 transition">Back</button>
          ) : <div />}
          {step < totalSteps ? (
            <button onClick={handleNext} disabled={isNextDisabled()} className="px-6 py-2 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-500 transition disabled:bg-gray-600 disabled:cursor-not-allowed">Next</button>
          ) : (
            <button onClick={() => onComplete(profile)} className="px-6 py-2 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-500 transition">Create Account</button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Onboarding;