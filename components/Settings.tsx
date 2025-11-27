import React, { useState } from 'react';
import type { UserProfile, VoiceOption } from '../types';

interface SettingsProps {
    onClose: () => void;
    onLogout: () => void;
    onUpdateProfile: (profile: UserProfile) => void;
    onUpdateAndRegenerate: (profile: UserProfile) => void;
    userProfile: UserProfile;
}

const voiceOptions: VoiceOption[] = ['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'];

const Settings: React.FC<SettingsProps> = ({ onClose, onLogout, userProfile, onUpdateProfile, onUpdateAndRegenerate }) => {
    const [profile, setProfile] = useState<UserProfile>(userProfile);

    const handleSaveAndRegenerate = () => {
        onUpdateAndRegenerate(profile);
        onClose();
    };

    const handleSave = () => {
        onUpdateProfile(profile);
        onClose();
    }
    
    return (
        <div className="fixed inset-0 bg-black/60 z-40 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-lg m-4 border border-gray-700 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Settings</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">&times;</button>
                </div>
                
                <div className="space-y-6">
                    {/* Voice Selection */}
                    <div>
                        <label className="block text-lg font-semibold text-gray-200 mb-2">Podcast Voice</label>
                        <select
                            value={profile.preferences.voice}
                            onChange={e => setProfile(p => ({ ...p, preferences: { ...p.preferences, voice: e.target.value as VoiceOption } }))}
                            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
                        >
                            {voiceOptions.map(voice => <option key={voice} value={voice}>{voice}</option>)}
                        </select>
                    </div>

                    {/* Detailed Interests */}
                    <div>
                        <label htmlFor="detailedInterests" className="block text-lg font-semibold text-gray-200 mb-2">Refine Your Interests</label>
                        <p className="text-sm text-gray-400 mb-2">Add specific topics, stocks, or creators you follow to get even more personalized content. (e.g., "NVIDIA stock, React.js framework, sci-fi movies by Denis Villeneuve")</p>
                        <textarea
                            id="detailedInterests"
                            rows={3}
                            value={profile.detailedInterests}
                            onChange={e => setProfile(p => ({...p, detailedInterests: e.target.value}))}
                            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
                        />
                    </div>

                    {/* Email Integration */}
                    <div>
                         <h3 className="block text-lg font-semibold text-gray-200 mb-2">Integrations</h3>
                         <div className="p-4 bg-gray-700/50 rounded-lg border border-gray-600">
                            <div className="flex items-center justify-between">
                                <label htmlFor="emailIntegration" className="font-medium text-gray-200">Summarize Email Tasks</label>
                                <label htmlFor="emailIntegration" className="relative inline-flex items-center cursor-pointer">
                                    <input 
                                        type="checkbox" 
                                        id="emailIntegration" 
                                        className="sr-only peer" 
                                        checked={profile.settings?.emailIntegration ?? false}
                                        onChange={e => setProfile(p => ({ ...p, settings: { ...p.settings, emailIntegration: e.target.checked } }))}
                                    />
                                    <div className="w-11 h-6 bg-gray-600 rounded-full peer peer-focus:ring-4 peer-focus:ring-indigo-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                                </label>
                            </div>
                            <p className="text-xs text-gray-400 mt-2">Allow Orbit to securely connect to your email to summarize actionable tasks. (Simulation)</p>
                         </div>
                    </div>
                    
                    {/* Schedule */}
                    <div>
                        <h3 className="block text-lg font-semibold text-gray-200 mb-2">Email Briefings</h3>
                        <p className="text-sm text-gray-400 mb-3">Get your personalized briefing sent to your inbox.</p>
                        
                        <div className="p-4 bg-gray-700/50 rounded-lg border border-gray-600">
                            <div className="flex items-center justify-between">
                                <label htmlFor="emailEnabled" className="font-medium text-gray-200">Enable Email Delivery</label>
                                <label htmlFor="emailEnabled" className="relative inline-flex items-center cursor-pointer">
                                    <input 
                                        type="checkbox" 
                                        id="emailEnabled" 
                                        className="sr-only peer" 
                                        checked={profile.schedule.enabled}
                                        onChange={e => setProfile(p => ({ ...p, schedule: { ...p.schedule, enabled: e.target.checked } }))}
                                    />
                                    <div className="w-11 h-6 bg-gray-600 rounded-full peer peer-focus:ring-4 peer-focus:ring-indigo-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                                </label>
                            </div>
                            
                            {profile.schedule.enabled && (
                                <div className="mt-4 pt-4 border-t border-gray-700 space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label htmlFor="frequency" className="block text-sm font-medium text-gray-400 mb-1">Frequency</label>
                                            <select
                                                id="frequency"
                                                value={profile.schedule.frequency}
                                                onChange={e => setProfile(p => ({ ...p, schedule: { ...p.schedule, frequency: e.target.value as UserProfile['schedule']['frequency'] } }))}
                                                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
                                            >
                                                <option value="daily">Daily</option>
                                                <option value="weekdays">Weekdays</option>
                                                <option value="weekly">Weekly</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label htmlFor="deliveryTime" className="block text-sm font-medium text-gray-400 mb-1">Time</label>
                                            <input
                                                type="time"
                                                id="deliveryTime"
                                                value={profile.schedule.time}
                                                onChange={e => setProfile(p => ({ ...p, schedule: { ...p.schedule, time: e.target.value } }))}
                                                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="border-t border-gray-700 pt-6 space-y-4">
                         <button onClick={handleSaveAndRegenerate} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded transition-colors">
                            Save and Regenerate
                        </button>
                         <button onClick={handleSave} className="w-full border border-indigo-500 text-indigo-300 hover:bg-indigo-500/20 font-bold py-2 px-4 rounded transition-colors">
                            Save Settings
                        </button>
                        <button 
                            onClick={onLogout}
                            className="w-full bg-gray-600/80 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded transition-colors"
                        >
                            Log Out
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;
