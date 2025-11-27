import React from 'react';
import IntroPlayer from './IntroPlayer';
import DashboardMockup from './DashboardMockup';
import AudioWaveform from './AudioWaveform';
import { CheckCircleIcon } from './icons';

const FeatureCard: React.FC<{ icon: React.ReactNode, title: string, description: string }> = ({ icon, title, description }) => (
    <div className="bg-gray-800/50 p-6 rounded-2xl border border-gray-700/50 backdrop-blur-sm transform transition-transform duration-300 hover:-translate-y-2">
        <div className="mb-4 w-12 h-12 bg-indigo-600/30 rounded-full flex items-center justify-center border border-indigo-500/50">
            {icon}
        </div>
        <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
        <p className="text-gray-400 leading-relaxed">{description}</p>
    </div>
);

const TestimonialCard: React.FC<{ quote: string, name: string, title: string, avatar: string }> = ({ quote, name, title, avatar }) => (
    <div className="bg-gray-800/50 p-8 rounded-2xl border border-gray-700/50 backdrop-blur-sm h-full flex flex-col">
        <p className="text-gray-300 italic mb-6 flex-grow">"{quote}"</p>
        <div className="flex items-center">
            <div className="w-12 h-12 rounded-full bg-indigo-500/20 flex items-center justify-center font-bold text-indigo-300 border border-indigo-500/30 mr-4">
                {avatar}
            </div>
            <div>
                <p className="font-bold text-white">{name}</p>
                <p className="text-sm text-gray-400">{title}</p>
            </div>
        </div>
    </div>
);


const LandingPage: React.FC<{ onSignUpClick: () => void; onLoginClick: () => void; }> = ({ onSignUpClick, onLoginClick }) => {
  return (
    <div className="min-h-screen bg-gray-900 text-white overflow-x-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-grid-gray-700/[0.2] z-0"></div>
        <div className="absolute top-0 left-[-200px] w-[500px] h-[500px] bg-indigo-900/50 rounded-full blur-3xl animate-pulse z-0"></div>
        <div className="absolute bottom-0 right-[-200px] w-[500px] h-[500px] bg-purple-900/40 rounded-full blur-3xl delay-1000 z-0"></div>

        <div className="relative z-10">
            <nav className="p-4 flex justify-between items-center max-w-7xl mx-auto">
                <div className="flex items-center space-x-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <h1 className="text-2xl font-bold">Orbit</h1>
                </div>
                <div>
                    <button onClick={onLoginClick} className="px-4 py-2 rounded-lg text-gray-300 font-semibold hover:bg-gray-800 transition mr-2">Log In</button>
                    <button onClick={onSignUpClick} className="bg-indigo-600 text-white font-semibold py-2 px-5 rounded-lg hover:bg-indigo-500 transition-transform transform hover:scale-105 shadow-lg">
                        Get Started
                    </button>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="py-24 md:py-32 text-center">
                    <div className="inline-block bg-indigo-500/10 text-indigo-300 text-sm font-semibold py-2 px-4 rounded-full border border-indigo-500/30 mb-6">
                        An Interactive Demo powered by the Gemini API
                    </div>
                    <h1 className="text-5xl md:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500 mb-6 leading-tight">
                        Content Revolving Around Your World
                    </h1>
                    <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto mb-10">
                        Orbit is your personal AI that transforms the world's noise into a clear signal. Get a unique daily briefing—with audio, articles, and tasks—to learn, act, and grow.
                    </p>
                    <button onClick={onSignUpClick} className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold py-4 px-10 rounded-lg text-lg hover:from-indigo-600 hover:to-purple-700 transition-transform transform hover:scale-105 shadow-2xl">
                        Launch Your Orbit for Free
                    </button>
                </div>
                
                <div className="relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl blur-xl opacity-25 group-hover:opacity-40 transition duration-1000 animate-tilt"></div>
                    <div className="relative">
                        <DashboardMockup />
                    </div>
                </div>
                
                <div className="py-24 md:py-32">
                    <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center">
                        <div>
                            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Your World, Distilled.</h2>
                            <p className="text-lg text-gray-400 mb-8">
                                Orbit goes beyond generic news. It curates a briefing that's uniquely yours by synthesizing information across your entire digital life.
                            </p>
                            <ul className="space-y-4">
                                <li className="flex items-start space-x-4">
                                    <CheckCircleIcon className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                                    <div>
                                        <h4 className="font-semibold text-white">Your Interests, Amplified</h4>
                                        <p className="text-gray-400">From niche hobbies to broad passions, get updates that matter to you.</p>
                                    </div>
                                </li>
                                <li className="flex items-start space-x-4">
                                    <CheckCircleIcon className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                                    <div>
                                        <h4 className="font-semibold text-white">Market & Stock Monitoring</h4>
                                        <p className="text-gray-400">Follow specific stocks or general market trends, with insights tailored to your portfolio.</p>
                                    </div>
                                </li>
                                <li className="flex items-start space-x-4">
                                    <CheckCircleIcon className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                                    <div>
                                        <h4 className="font-semibold text-white">Location-Aware Content</h4>
                                        <p className="text-gray-400">Receive local news, event suggestions, and updates relevant to where you are.</p>
                                    </div>
                                </li>
                            </ul>
                        </div>
                        <div className="mt-8 md:mt-0">
                            <AudioWaveform />
                        </div>
                    </div>
                </div>

                <div className="py-24 md:py-32 text-center">
                    <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Hear it in Action</h2>
                    <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-12">Listen to an AI-generated podcast introduction, created on the fly. This is the audio experience you get with every Orbit briefing.</p>
                    <IntroPlayer />
                </div>
                
                <div className="py-24 md:py-32">
                    <div className="text-center mb-16">
                         <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">How Orbit Works</h2>
                         <p className="text-lg text-gray-400 max-w-2xl mx-auto">Three simple steps to a more focused and informed you.</p>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8">
                        <FeatureCard 
                            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>}
                            title="1. Personalize"
                            description="Tell Orbit what you care about—your interests, goals, and location. The more it knows, the smarter it gets."
                        />
                         <FeatureCard 
                            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 14l9-5-9-5-9 5 9 5z" /><path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-9.998 12.078 12.078 0 01.665-6.479L12 14z" /><path d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-9.998 12.078 12.078 0 01.665-6.479L12 14z" /></svg>}
                            title="2. Synthesize"
                            description="Each day, Orbit scans millions of data points—news, articles, trends—and crafts a unique briefing just for you."
                        />
                         <FeatureCard 
                            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>}
                            title="3. Act"
                            description="Your briefing isn't just for reading. It comes with a podcast and a prioritized to-do list to turn insight into action."
                        />
                    </div>
                </div>

                <div className="py-24 md:py-32">
                    <div className="text-center mb-16">
                         <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Don't Just Take Our Word For It</h2>
                         <p className="text-lg text-gray-400 max-w-2xl mx-auto">See how Orbit is helping people cut through the noise and focus on what matters.</p>
                    </div>
                    <div className="grid md:grid-cols-2 gap-8">
                        <TestimonialCard
                            quote="Orbit has completely changed my morning routine. I used to spend an hour sifting through newsletters. Now I get a concise, personalized briefing and a podcast in 10 minutes. It's a game-changer for my productivity."
                            name="Alex Martinez"
                            title="Founder & CEO"
                            avatar="AM"
                        />
                        <TestimonialCard
                            quote="As a lifelong learner, I love how Orbit connects news to my specific interests. The 'Dive Deeper' feature is fantastic. I'm learning more than ever, without the feeling of being overwhelmed."
                            name="Dr. Chloe Davis"
                            title="Research Scientist"
                            avatar="CD"
                        />
                    </div>
                </div>
                
                <div className="py-24 md:py-32 text-center">
                     <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Ready to Distill Your Universe?</h2>
                     <p className="text-xl text-gray-300 max-w-2xl mx-auto mb-10">
                        Stop scrolling, start acting. Your personalized AI companion is one click away.
                    </p>
                    <button onClick={onSignUpClick} className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold py-4 px-10 rounded-lg text-lg hover:from-indigo-600 hover:to-purple-700 transition-transform transform hover:scale-105 shadow-2xl">
                        Launch Your Orbit for Free
                    </button>
                </div>


            </main>

            <footer className="text-center p-8 mt-16 border-t border-gray-800">
                <p className="text-gray-500">&copy; {new Date().getFullYear()} Orbit. All rights reserved.</p>
            </footer>
        </div>
    </div>
  );
};

export default LandingPage;
