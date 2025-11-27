import React from 'react';
import type { GroundingChunk } from '../types';

const SourceList: React.FC<{ sources: GroundingChunk[] }> = ({ sources }) => {
    
    const renderSource = (source: GroundingChunk, index: number) => {
        // FIX: Add check for source.web.uri as it's now optional to align with SDK types.
        if ('web' in source && source.web?.uri) {
            return (
                <a href={source.web.uri} target="_blank" rel="noopener noreferrer" key={index}
                   className="flex items-center space-x-3 p-3 bg-gray-700/50 hover:bg-gray-700 rounded-lg transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9V3m0 18a9 9 0 009-9m-9 9a9 9 0 00-9-9" /></svg>
                    <span className="text-indigo-400 text-sm font-medium truncate">{source.web.title || 'Web Source'}</span>
                </a>
            );
        }
        // FIX: Add check for source.maps.uri as it's now optional to align with SDK types.
        if ('maps' in source && source.maps?.uri) {
            return (
                <a href={source.maps.uri} target="_blank" rel="noopener noreferrer" key={index}
                   className="flex items-center space-x-3 p-3 bg-gray-700/50 hover:bg-gray-700 rounded-lg transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    <span className="text-indigo-400 text-sm font-medium truncate">{source.maps.title || 'Map Location'}</span>
                </a>
            );
        }
        return null;
    }

    return (
        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-6 md:p-8 shadow-lg">
            <h2 className="text-2xl font-bold mb-4">Sources</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {sources.map(renderSource)}
            </div>
        </div>
    );
};

export default SourceList;