import React, { useState } from 'react';
import type { UserProfile, OrbitCustomization } from '../types';

interface NewOrbitModalProps {
    onClose: () => void;
    onGenerate: (customization: OrbitCustomization) => void;
    userProfile: UserProfile;
}

const NewOrbitModal: React.FC<NewOrbitModalProps> = ({ onClose, onGenerate, userProfile }) => {
    const [customTopic, setCustomTopic] = useState('');
    const [schedule, setSchedule] = useState<'now' | 'tomorrow_morning'>('now');

    const suggestedTopics = [
        ...userProfile.interests.slice(0, 2),
        `The latest news on ${userProfile.goals.money}`,
    ];

    const handleGenerate = () => {
        onGenerate({ customTopic, schedule });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-40 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-lg m-4 border border-gray-700" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Create a New Orbit</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">&times;</button>
                </div>
                
                <div className="space-y-6">
                    {/* Custom Topic */}
                    <div>
                        <label htmlFor="customTopic" className="block text-lg font-semibold text-gray-200 mb-2">What should this Orbit focus on?</label>
                        <p className="text-sm text-gray-400 mb-2">Enter a topic, question, or theme for a one-off briefing. Leave blank for your regular personalized content.</p>
                        <textarea
                            id="customTopic"
                            rows={3}
                            placeholder="e.g., The future of artificial intelligence, a summary of NVIDIA's latest earnings call..."
                            value={customTopic}
                            onChange={e => setCustomTopic(e.target.value)}
                            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
                        />
                    </div>

                     {/* AI Suggestions */}
                    <div>
                        <h3 className="text-md font-semibold text-gray-300 mb-2">Suggestions for you:</h3>
                        <div className="flex flex-wrap gap-2">
                            {suggestedTopics.map(topic => (
                                <button key={topic} onClick={() => setCustomTopic(topic)} className="px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/40 hover:text-white">
                                    {topic}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Schedule */}
                    <div>
                        <h3 className="block text-lg font-semibold text-gray-200 mb-2">Schedule</h3>
                        <div className="grid grid-cols-2 gap-3">
                            <button 
                                onClick={() => setSchedule('now')}
                                className={`p-4 rounded-lg border-2 text-center transition ${schedule === 'now' ? 'bg-indigo-600 border-indigo-500' : 'bg-gray-700 border-gray-600 hover:border-indigo-500'}`}
                            >
                                <span className="font-semibold">Generate Now</span>
                                <p className="text-xs text-gray-300">Start briefing in ~2 mins</p>
                            </button>
                             <button 
                                onClick={() => setSchedule('tomorrow_morning')}
                                className={`p-4 rounded-lg border-2 text-center transition ${schedule === 'tomorrow_morning' ? 'bg-indigo-600 border-indigo-500' : 'bg-gray-700 border-gray-600 hover:border-indigo-500'}`}
                            >
                                <span className="font-semibold">Tomorrow Morning</span>
                                <p className="text-xs text-gray-300">Deliver at 7:00 AM</p>
                            </button>
                        </div>
                         <p className="text-xs text-gray-500 mt-2">Scheduling feature is for demonstration purposes.</p>
                    </div>

                    {/* Action Buttons */}
                    <div className="border-t border-gray-700 pt-6">
                         <button onClick={handleGenerate} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg transition-colors">
                            Generate Orbit
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NewOrbitModal;