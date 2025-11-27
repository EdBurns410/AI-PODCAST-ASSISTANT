import React, { useState, useMemo } from 'react';
import type { UserProfile, PersonalDetails } from '../types';

interface DeeperProfileModalProps {
    onClose: () => void;
    onUpdateProfile: (updater: (profile: UserProfile) => UserProfile) => void;
    userProfile: UserProfile;
}

type Question = {
    key: keyof PersonalDetails;
    question: string;
    type: 'text' | 'select';
    options?: readonly { value: string; label: string }[];
};

const ALL_QUESTIONS: readonly Question[] = [
    {
        key: 'profession',
        question: "What is your profession or what field do you work in?",
        type: 'text',
    },
    {
        key: 'gender',
        question: "What is your gender?",
        type: 'select',
        options: [
            { value: 'male', label: 'Male' },
            { value: 'female', label: 'Female' },
            { value: 'non_binary', label: 'Non-binary' },
            { value: 'prefer_not_say', label: 'Prefer not to say' },
        ]
    },
    {
        key: 'familyStatus',
        question: "Which of these best describes your family status?",
        type: 'select',
        options: [
            { value: 'single', label: 'Single' },
            { value: 'in_relationship', label: 'In a relationship' },
            { value: 'married', label: 'Married' },
            { value: 'with_children', label: 'With Children' },
            { value: 'prefer_not_say', label: 'Prefer not to say' },
        ]
    },
    {
        key: 'healthGoals',
        question: "What are some of your top health or fitness goals right now?",
        type: 'text',
    },
];

const DeeperProfileModal: React.FC<DeeperProfileModalProps> = ({ onClose, onUpdateProfile, userProfile }) => {
    const questionsToAsk = useMemo(() => {
        return ALL_QUESTIONS.filter(q => !userProfile.personalDetails || !userProfile.personalDetails[q.key]);
    }, [userProfile.personalDetails]);

    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answer, setAnswer] = useState('');

    const handleNext = (skip: boolean = false) => {
        const isAnswering = !skip && answer.trim();

        if (isAnswering) {
            const questionKey = questionsToAsk[currentQuestionIndex].key;
            onUpdateProfile(prev => ({
                ...prev,
                personalDetails: {
                    ...prev.personalDetails,
                    [questionKey]: answer,
                }
            }));
            
            // After answering, if this was the last question, close.
            if (questionsToAsk.length <= 1) {
                onClose();
            } else {
                // Otherwise, the list will shrink and the next question will be at the same index.
                // We just need to clear the answer for the next question.
                setAnswer('');
            }
        } else { // This block handles skipping or submitting an empty answer
            // If we are skipping the last question, close.
            if (currentQuestionIndex >= questionsToAsk.length - 1) {
                onClose();
            } else {
                // Move to the next question in the current list.
                setCurrentQuestionIndex(prev => prev + 1);
            }
        }
    };
    
    if (questionsToAsk.length === 0) {
        // This can happen if the modal is opened but all questions have been answered.
        // We can just close it, or show a thank you message.
        setTimeout(onClose, 0);
        return null;
    }

    const currentQuestion = questionsToAsk[currentQuestionIndex];
    if (!currentQuestion) {
        // This is a safeguard. If the index somehow gets out of sync, close the modal.
        setTimeout(onClose, 0);
        return null;
    }


    return (
        <div className="fixed inset-0 bg-black/60 z-40 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-lg m-4 border border-gray-700" onClick={e => e.stopPropagation()}>
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-indigo-300 mb-2">Just a few more questions...</h2>
                    <p className="text-gray-400">This will help me understand you better. You can always skip.</p>
                     <div className="w-full bg-gray-700 rounded-full h-1.5 mt-4">
                        <div className="bg-indigo-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${((currentQuestionIndex + 1) / questionsToAsk.length) * 100}%` }}></div>
                    </div>
                </div>
                
                <div className="space-y-4 min-h-[150px]">
                    <label className="block text-lg font-semibold text-gray-200">{currentQuestion.question}</label>
                    {currentQuestion.type === 'text' ? (
                        <input
                            type="text"
                            value={answer}
                            onChange={e => setAnswer(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleNext()}
                            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
                        />
                    ) : (
                        <div className="grid grid-cols-2 gap-3">
                            {currentQuestion.options?.map(opt => (
                                 <button 
                                    key={opt.value}
                                    onClick={() => setAnswer(opt.value)}
                                    className={`p-3 rounded-lg border-2 text-center transition ${answer === opt.value ? 'bg-indigo-600 border-indigo-500' : 'bg-gray-700 border-gray-600 hover:border-indigo-500'}`}
                                >
                                    <span className="font-semibold">{opt.label}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="border-t border-gray-700 pt-4 mt-6 flex justify-between items-center">
                    <button onClick={() => handleNext(true)} className="text-gray-400 hover:text-white font-semibold py-2 px-4 rounded-lg transition-colors">
                        Skip
                    </button>
                    <div className="space-x-2">
                         <button onClick={onClose} className="text-indigo-300 hover:bg-indigo-500/10 font-semibold py-2 px-4 rounded-lg transition-colors">
                            Finish Later
                        </button>
                        <button onClick={() => handleNext()} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-gray-600" disabled={!answer}>
                            Save & Next
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DeeperProfileModal;