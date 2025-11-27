import React from 'react';
import type { UserProfile, UserMemory } from '../types';

interface ProfileViewProps {
  userProfile: UserProfile;
  onUpdateProfile: (updater: (profile: UserProfile) => UserProfile) => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ userProfile, onUpdateProfile }) => {

    const handleDeleteMemory = (memoryId: string) => {
        onUpdateProfile(prev => ({
            ...prev,
            memory: prev.memory.filter(m => m.id !== memoryId)
        }));
    };
    
    const handleDeleteInterest = (interest: string) => {
        onUpdateProfile(prev => ({
            ...prev,
            interests: prev.interests.filter(i => i !== interest)
        }));
    };
    
    const handleDeleteTopic = (topic: string) => {
        onUpdateProfile(prev => ({
            ...prev,
            deepDiveTopics: prev.deepDiveTopics.filter(t => t !== topic)
        }));
    };

    const handleDeleteMutedTopic = (topic: string) => {
        onUpdateProfile(prev => ({
            ...prev,
            mutedTopics: (prev.mutedTopics || []).filter(t => t !== topic)
        }));
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div>
                <h1 className="text-4xl font-bold text-white mb-2">Your Profile & Memory</h1>
                <p className="text-lg text-gray-400">This is what Orbit knows about you. Manage this information to refine your daily briefings.</p>
            </div>

            {/* Core Profile */}
            <div className="bg-gray-800/50 p-6 rounded-lg border border-gray-700">
                <h2 className="text-2xl font-bold mb-4">Core Profile</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-gray-300 capitalize">
                    <p><strong>Name:</strong> {userProfile.name}</p>
                    <p className="normal-case"><strong>Email:</strong> {userProfile.email}</p>
                    <p><strong>Location:</strong> {userProfile.location}</p>
                    <p><strong>Money Goal:</strong> {userProfile.goals.money}</p>
                    <p><strong>Life Goal:</strong> {userProfile.goals.life}</p>
                    <p><strong>Profession:</strong> {userProfile.personalDetails?.profession || 'Not set'}</p>
                    <p><strong>Gender:</strong> {userProfile.personalDetails?.gender || 'Not set'}</p>
                    <p><strong>Family Status:</strong> {userProfile.personalDetails?.familyStatus || 'Not set'}</p>
                    <p><strong>Health Goals:</strong> {userProfile.personalDetails?.healthGoals || 'Not set'}</p>
                </div>
                <p className="text-xs text-gray-500 mt-4">To edit core details, go to Settings or answer questions on the Home screen.</p>
            </div>
            
            {/* Interests */}
            <div className="bg-gray-800/50 p-6 rounded-lg border border-gray-700">
                <h2 className="text-2xl font-bold mb-4">Your Interests</h2>
                <div className="flex flex-wrap gap-2">
                    {userProfile.interests.map(interest => (
                         <span key={interest} className="flex items-center bg-gray-700 text-gray-200 text-sm font-medium pl-3 pr-2 py-1 rounded-full">
                            {interest}
                            <button onClick={() => handleDeleteInterest(interest)} className="ml-2 text-gray-500 hover:text-white">&times;</button>
                        </span>
                    ))}
                </div>
                 <p className="text-xs text-gray-500 mt-4">You can add more interests during the onboarding flow or by re-generating an orbit with new topics.</p>
            </div>

            {/* Deep Dive Topics */}
             <div className="bg-gray-800/50 p-6 rounded-lg border border-gray-700">
                <h2 className="text-2xl font-bold mb-4">Deep Dive Topics</h2>
                 <p className="text-gray-400 mb-4 text-sm">These are topics you've shown specific interest in.</p>
                <div className="flex flex-wrap gap-2">
                    {userProfile.deepDiveTopics.map(topic => (
                         <span key={topic} className="flex items-center bg-indigo-500/20 text-indigo-300 text-sm font-medium pl-3 pr-2 py-1 rounded-full">
                            {topic}
                            <button onClick={() => handleDeleteTopic(topic)} className="ml-2 text-indigo-400 hover:text-white">&times;</button>
                        </span>
                    ))}
                </div>
            </div>

            {/* Muted Topics */}
            <div className="bg-gray-800/50 p-6 rounded-lg border border-gray-700">
                <h2 className="text-2xl font-bold mb-4">Muted Topics</h2>
                <p className="text-gray-400 mb-4 text-sm">Orbit will avoid these topics in your future briefings.</p>
                <div className="flex flex-wrap gap-2">
                    {userProfile.mutedTopics && userProfile.mutedTopics.map(topic => (
                        <span key={topic} className="flex items-center bg-red-900/40 text-red-300 text-sm font-medium pl-3 pr-2 py-1 rounded-full">
                        {topic}
                        <button onClick={() => handleDeleteMutedTopic(topic)} className="ml-2 text-red-400 hover:text-white">&times;</button>
                    </span>
                    ))}
                    {(!userProfile.mutedTopics || userProfile.mutedTopics.length === 0) && (
                        <p className="text-gray-500 text-sm">You haven't muted any topics yet.</p>
                    )}
                </div>
            </div>

            {/* Memory */}
            <div className="bg-gray-800/50 p-6 rounded-lg border border-gray-700">
                <h2 className="text-2xl font-bold mb-4">Orbit's Memory</h2>
                <p className="text-gray-400 mb-4 text-sm">These are your direct answers to Orbit's questions. Deleting items here will affect future personalization.</p>
                <div className="space-y-4">
                    {userProfile.memory && userProfile.memory.length > 0 ? (
                        userProfile.memory.slice().reverse().map(mem => (
                            <div key={mem.id} className="bg-gray-700/50 p-4 rounded-lg flex justify-between items-start">
                                <div>
                                    <p className="font-semibold text-gray-400">{mem.question}</p>
                                    <p className="text-white text-lg">"{mem.answer}"</p>
                                </div>
                                <button onClick={() => handleDeleteMemory(mem.id)} className="text-gray-500 hover:text-red-400 transition-colors p-1">
                                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                                </button>
                            </div>
                        ))
                    ) : (
                        <p className="text-gray-500">No memories yet. Answer the daily question on the home screen to help Orbit learn!</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProfileView;