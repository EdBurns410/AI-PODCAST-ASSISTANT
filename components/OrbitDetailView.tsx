import React from 'react';
import type { Orbit, ArticleSection } from '../types';
import OrbitArticle from './BriefingArticle';
import PodcastPlayer from './PodcastPlayer';
import TaskList from './TaskList';
import { LoadingSpinner } from './LoadingSpinner';
import SourceList from './SourceList';

interface OrbitDetailViewProps {
  orbit: Orbit;
  audioUrl: string | null;
  isAudioLoading: boolean;
  onDiveDeeper: (topic: string) => void;
  onMuteTopic: (topic: string) => void;
  onGenerateDeeperDive: (orbitId: string, sectionIndex: number, section: ArticleSection) => void;
  onProcessArticleSection: (orbitId: string, sectionIndex: number, action: 'summarize' | 'simplify', content: string) => void;
}

const OrbitDetailView: React.FC<OrbitDetailViewProps> = ({ orbit, audioUrl, isAudioLoading, onDiveDeeper, onGenerateDeeperDive, onMuteTopic, onProcessArticleSection }) => {
  if (orbit.status === 'generating') {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <LoadingSpinner />
        <p className="mt-4 text-gray-400">Your Orbit is generating...</p>
        <p className="text-gray-500">This can take a moment. Feel free to check back soon.</p>
      </div>
    );
  }

  if (orbit.status === 'failed' || !orbit.briefing) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <p className="text-red-400">Failed to generate this Orbit.</p>
        <p className="text-gray-500">Please try creating a new one.</p>
      </div>
    );
  }

  const { briefing, customization } = orbit;

  return (
    <div className="space-y-8 pb-32">
        <div>
            <p className="text-sm text-gray-400 mb-2">Generated on {new Date(orbit.generatedAt).toLocaleString()}</p>
            {customization?.customTopic && (
                <div className="mb-4 bg-indigo-900/30 p-3 rounded-lg border border-indigo-700/50 text-sm text-indigo-300">
                    <span className="font-semibold">Focused on:</span> {customization.customTopic}
                </div>
            )}
            <OrbitArticle 
                orbit={orbit} 
                onGenerateDeeperDive={onGenerateDeeperDive}
                onProcessArticleSection={onProcessArticleSection}
                onPreferTopic={onDiveDeeper}
                onMuteTopic={onMuteTopic}
            />
        </div>

        {briefing.sources && briefing.sources.length > 0 && (
            <SourceList sources={briefing.sources} />
        )}

        {briefing.keyTopics && briefing.keyTopics.length > 0 && (
            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-6 md:p-8 shadow-lg">
                <h2 className="text-2xl font-bold mb-4">Key Topics</h2>
                <div className="flex flex-wrap gap-3">
                    {briefing.keyTopics.map(topic => (
                        <button key={topic} onClick={() => onDiveDeeper(topic)} className="px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/40 hover:text-white">
                            {topic}
                        </button>
                    ))}
                </div>
                 <p className="text-xs text-gray-500 mt-4">Click a topic to tell Orbit you'd like to see more content like this in the future.</p>
            </div>
        )}
        
        <TaskList initialTasks={briefing.tasks} />
        
        {isAudioLoading && (
            <div className="fixed bottom-0 left-0 right-0 z-30">
                <div className="bg-gray-800/80 backdrop-blur-lg border-t border-gray-700 p-4 mx-auto max-w-4xl md:rounded-t-lg flex items-center justify-center space-x-3">
                    <LoadingSpinner />
                    <p className="text-gray-400">Preparing your podcast...</p>
                </div>
            </div>
        )}
        {audioUrl && <PodcastPlayer audioUrl={audioUrl} />}
    </div>
  );
};

export default OrbitDetailView;