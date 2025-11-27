import React from 'react';
import { PlayIcon, CheckCircleIcon, RadioButtonUncheckedIcon } from './icons';

const AnimatedElement: React.FC<{ children: React.ReactNode, delay: number, className?: string }> = ({ children, delay, className }) => (
    <div 
      className={`opacity-0 animate-[fadeIn_0.5s_ease-out_forwards] ${className}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
    </div>
);

const DashboardMockup = () => (
    <div className="max-w-5xl mx-auto p-4 rounded-2xl bg-gray-900/50 border border-gray-700 relative overflow-hidden shadow-2xl">
        <div className="absolute inset-0 bg-grid-gray-700/[0.1]"></div>
        <div className="relative flex flex-col lg:flex-row gap-6">
            
            {/* Left side: Article */}
            <div className="flex-1 space-y-4 bg-gray-800/30 p-4 rounded-lg border border-gray-700/50 backdrop-blur-sm">
                <AnimatedElement delay={100}>
                  <div className="w-full h-40 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-lg"></div>
                </AnimatedElement>
                <AnimatedElement delay={200}>
                  <div className="w-3/4 h-6 bg-gray-700/80 rounded"></div>
                </AnimatedElement>
                <div className="space-y-2">
                    <AnimatedElement delay={300}><div className="w-full h-4 bg-gray-700/60 rounded"></div></AnimatedElement>
                    <AnimatedElement delay={400}><div className="w-full h-4 bg-gray-700/60 rounded"></div></AnimatedElement>
                    <AnimatedElement delay={500}><div className="w-5/6 h-4 bg-gray-700/60 rounded"></div></AnimatedElement>
                </div>
                 <AnimatedElement delay={600}>
                  <div className="w-1/3 h-4 bg-indigo-500/40 rounded-full mt-3"></div>
                </AnimatedElement>
            </div>

            {/* Right side: Tasks & Player */}
            <div className="lg:w-1/3 space-y-4">
                {/* Tasks */}
                <AnimatedElement delay={300} className="bg-gray-800/30 p-4 rounded-lg border border-gray-700/50 backdrop-blur-sm h-full">
                    <div className="w-1/2 h-5 bg-gray-700/80 rounded mb-4"></div>
                    <div className="space-y-3">
                        <div className="flex items-center space-x-3 text-sm">
                            <CheckCircleIcon className="w-5 h-5 text-green-500 flex-shrink-0" />
                            <span className="w-full h-4 bg-gray-700/60 rounded line-through"></span>
                        </div>
                        <div className="flex items-center space-x-3 text-sm">
                            <RadioButtonUncheckedIcon className="w-5 h-5 text-gray-600 flex-shrink-0" />
                            <span className="w-full h-4 bg-gray-700/60 rounded"></span>
                        </div>
                         <div className="flex items-center space-x-3 text-sm">
                            <RadioButtonUncheckedIcon className="w-5 h-5 text-gray-600 flex-shrink-0" />
                            <span className="w-3/4 h-4 bg-gray-700/60 rounded"></span>
                        </div>
                    </div>
                </AnimatedElement>

                {/* Player */}
                 <AnimatedElement delay={500} className="bg-gray-800/30 p-4 rounded-lg border border-gray-700/50 backdrop-blur-sm">
                     <div className="flex items-center space-x-3">
                        <div className="p-3 bg-indigo-600/50 text-white rounded-full">
                            <PlayIcon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 space-y-2">
                             <div className="w-full h-3 bg-gray-700/80 rounded"></div>
                             <div className="w-1/2 h-2 bg-gray-700/50 rounded"></div>
                        </div>
                     </div>
                 </AnimatedElement>
            </div>
        </div>
    </div>
);

export default DashboardMockup;