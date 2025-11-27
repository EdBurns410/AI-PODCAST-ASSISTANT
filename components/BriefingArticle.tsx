import React, { ReactNode, useState, useRef, useEffect } from 'react';
import type { ArticleSection } from '../types';
import { LoadingSpinner } from './LoadingSpinner';
import { MoreVertIcon } from './icons';

const parseInlineMarkdown = (text: string): ReactNode => {
    const parts = text.split(/(\*\*.*?\*\*|_.*?_|\*.*?\*|\[[^\]]+\]\([^)]+\))/g).filter(Boolean);

    return (
        <>
            {parts.map((part, index) => {
                if (part.startsWith('**') && part.endsWith('**')) {
                    return <strong key={index} className="font-semibold text-gray-100">{part.slice(2, -2)}</strong>;
                }
                if ((part.startsWith('_') && part.endsWith('_')) || (part.startsWith('*') && part.endsWith('*'))) {
                    return <em key={index} className="italic text-gray-300">{part.slice(1, -1)}</em>;
                }
                const linkMatch = part.match(/\[([^\]]+)\]\(([^)]+)\)/);
                if (linkMatch) {
                    return (
                        <a href={linkMatch[2]} key={index} target="_blank" rel="noopener noreferrer"
                           className="text-indigo-400 hover:underline transition-colors font-medium">
                            {linkMatch[1]}
                        </a>
                    );
                }
                return part;
            })}
        </>
    );
};

export const SimpleMarkdown: React.FC<{ content: string }> = ({ content }) => {
    const blocks = content.split('\n\n').filter(block => block.trim() !== '');

    const renderedBlocks = blocks.map((block, index) => {
        if (block.startsWith('>')) {
            const blockquoteContent = block.split('\n').map(line => line.replace(/^> ?/, '')).join('\n');
            return (
                <blockquote key={index} className="border-l-4 border-indigo-500 pl-4 my-4 italic text-gray-400">
                    <p>{parseInlineMarkdown(blockquoteContent)}</p>
                </blockquote>
            );
        }

        const lines = block.split('\n').filter(line => line.trim() !== '');
        const isUnorderedList = lines.length > 0 && lines.every(line => line.trim().startsWith('* ') || line.trim().startsWith('- '));
        const isOrderedList = lines.length > 0 && lines.every(line => /^\d+\.\s/.test(line.trim()));

        if (isUnorderedList) {
            return (
                <ul key={index} className="list-disc pl-6 my-4 space-y-2 text-gray-300">
                    {lines.map((item, i) => <li key={i}>{parseInlineMarkdown(item.trim().substring(2))}</li>)}
                </ul>
            );
        }
        if (isOrderedList) {
            return (
                <ol key={index} className="list-decimal pl-6 my-4 space-y-2 text-gray-300">
                    {lines.map((item, i) => <li key={i}>{parseInlineMarkdown(item.trim().replace(/^\d+\.\s/, ''))}</li>)}
                </ol>
            );
        }

        return (
            <p key={index} className="text-gray-300 leading-relaxed my-4 first:mt-0 last:mb-0">
                {parseInlineMarkdown(block)}
            </p>
        );
    });

    return <>{renderedBlocks}</>;
};

const ActionMenu: React.FC<{ onAction: (action: 'summarize' | 'simplify') => void }> = ({ onAction }) => {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div className="relative" ref={menuRef}>
            <button onClick={() => setIsOpen(!isOpen)} className="text-gray-400 hover:text-white p-1 rounded-full">
                <MoreVertIcon className="w-5 h-5" />
            </button>
            {isOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-gray-900 border border-gray-700 rounded-md shadow-lg z-10">
                    <button onClick={() => { onAction('summarize'); setIsOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-800">Summarize</button>
                    <button onClick={() => { onAction('simplify'); setIsOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-800">Explain Simply</button>
                </div>
            )}
        </div>
    );
};


const ArticleSectionComponent: React.FC<{ 
    section: ArticleSection, 
    onGenerateDeeperDive: () => void,
    onProcessArticleSection: (action: 'summarize' | 'simplify') => void,
    onPreferTopic: () => void,
    onMuteTopic: () => void,
}> = ({ section, onGenerateDeeperDive, onProcessArticleSection, onPreferTopic, onMuteTopic }) => {
    const [isLoading, setIsLoading] = useState<'deeperDive' | 'summarize' | 'simplify' | null>(null);
    const [feedbackGiven, setFeedbackGiven] = useState<'prefer' | 'mute' | null>(null);

    const handleDeeperDiveClick = async () => {
        if (section.deeperDiveContent) return;
        setIsLoading('deeperDive');
        await onGenerateDeeperDive();
        setIsLoading(null);
    }

    const handleActionClick = async (action: 'summarize' | 'simplify') => {
        if (action === 'summarize' && section.summary) return;
        if (action === 'simplify' && section.simplifiedContent) return;
        setIsLoading(action);
        await onProcessArticleSection(action);
        setIsLoading(null);
    }

    const handlePreferClick = () => {
        onPreferTopic();
        setFeedbackGiven('prefer');
    };

    const handleMuteClick = () => {
        onMuteTopic();
        setFeedbackGiven('mute');
    };
    
    return (
        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl shadow-lg overflow-hidden">
            <div className="p-4 md:p-6">
                <div className="flex justify-between items-start mb-4">
                    <h2 className="text-2xl font-bold text-gray-100 flex-1">{section.heading}</h2>
                    <ActionMenu onAction={handleActionClick} />
                </div>
                {section.imageBase64 && (
                     <img 
                        src={`data:image/png;base64,${section.imageBase64}`} 
                        alt={section.heading} 
                        className="rounded-lg mb-6 w-full aspect-video object-cover" 
                    />
                )}
                <SimpleMarkdown content={section.content} />

                {isLoading === 'summarize' && <div className="mt-4 pt-4 border-t border-gray-700/50 flex items-center space-x-2 text-gray-400"><LoadingSpinner/><span>Summarizing...</span></div>}
                {section.summary && (
                    <div className="mt-4 pt-4 border-t border-gray-700/50">
                        <h3 className="font-semibold text-indigo-300 mb-2">Summary</h3>
                        <SimpleMarkdown content={section.summary} />
                    </div>
                )}
                {isLoading === 'simplify' && <div className="mt-4 pt-4 border-t border-gray-700/50 flex items-center space-x-2 text-gray-400"><LoadingSpinner/><span>Simplifying...</span></div>}
                {section.simplifiedContent && (
                    <div className="mt-4 pt-4 border-t border-gray-700/50">
                        <h3 className="font-semibold text-indigo-300 mb-2">Explained Simply</h3>
                        <SimpleMarkdown content={section.simplifiedContent} />
                    </div>
                )}
                
                <div className="mt-6 pt-4 border-t border-gray-700/50">
                    <div className="flex flex-wrap gap-x-6 gap-y-4 items-center justify-between">
                        <div>
                            {!section.deeperDiveContent && isLoading !== 'deeperDive' && (
                                <button onClick={handleDeeperDiveClick} className="flex items-center space-x-2 text-indigo-400 font-semibold hover:text-indigo-300 transition-colors">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9 9V5a1 1 0 112 0v4h4a1 1 0 110 2h-4v4a1 1 0 11-2 0v-4H5a1 1 0 110-2h4z" clipRule="evenodd" /></svg>
                                    <span>Dive Deeper</span>
                                </button>
                            )}
                            {isLoading === 'deeperDive' && (
                                <div className="flex items-center space-x-2 text-gray-400">
                                <LoadingSpinner />
                                <span>Getting more details...</span>
                                </div>
                            )}
                        </div>
                        
                        <div>
                            {feedbackGiven === 'prefer' ? (
                                <div className="flex items-center space-x-2 text-green-400">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333V17a1 1 0 001 1h6.364a1 1 0 00.943-.684l2.164-6.491a1 1 0 00-.443-1.257l-1.92-1.152a1 1 0 00-1.258.443l-1.152 1.92A1 1 0 018.667 11H8V5a1 1 0 00-1-1H4a1 1 0 00-1 1v5.333a1.5 1.5 0 011 1.414z" /></svg>
                                    <span className="text-sm font-semibold">Got it! More like this.</span>
                                </div>
                            ) : feedbackGiven === 'mute' ? (
                                <div className="flex items-center space-x-2 text-yellow-400">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                                    <span className="text-sm font-semibold">Okay, less of this topic.</span>
                                </div>
                            ) : (
                                <div className="flex items-center space-x-4">
                                    <button onClick={handlePreferClick} title="More like this" className="flex items-center space-x-1.5 text-gray-400 hover:text-white transition-colors text-sm">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333V17a1 1 0 001 1h6.364a1 1 0 00.943-.684l2.164-6.491a1 1 0 00-.443-1.257l-1.92-1.152a1 1 0 00-1.258.443l-1.152 1.92A1 1 0 018.667 11H8V5a1 1 0 00-1-1H4a1 1 0 00-1 1v5.333a1.5 1.5 0 011 1.414z" /></svg>
                                        <span className="hidden sm:inline">More like this</span>
                                    </button>
                                    <button onClick={handleMuteClick} title="Mute topic" className="flex items-center space-x-1.5 text-gray-400 hover:text-white transition-colors text-sm">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                                        <span className="hidden sm:inline">Mute topic</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {section.deeperDiveContent && (
                    <div className="mt-4 pt-4 border-t border-gray-700/50">
                        <SimpleMarkdown content={section.deeperDiveContent} />
                    </div>
                )}
            </div>
        </div>
    );
}

interface OrbitArticleProps {
  orbit: any; // Orbit type
  onGenerateDeeperDive: (orbitId: string, sectionIndex: number, section: ArticleSection) => void;
  onProcessArticleSection: (orbitId: string, sectionIndex: number, action: 'summarize' | 'simplify', content: string) => void;
  onPreferTopic: (topic: string) => void;
  onMuteTopic: (topic: string) => void;
}

const OrbitArticle: React.FC<OrbitArticleProps> = ({ orbit, onGenerateDeeperDive, onProcessArticleSection, onPreferTopic, onMuteTopic }) => {
    if (!orbit.briefing || !orbit.briefing.article || orbit.briefing.article.length === 0) {
        return (
            <div className="text-center text-gray-400">
                <p>No article content available.</p>
            </div>
        );
    }
    
    const article = orbit.briefing.article;

    return (
        <div className="space-y-6">
             <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400 mb-6">
                Today's Orbit
            </h1>

            {article.map((section: ArticleSection, index: number) => (
                <ArticleSectionComponent 
                    key={index}
                    section={section}
                    onGenerateDeeperDive={() => onGenerateDeeperDive(orbit.id, index, section)}
                    onProcessArticleSection={(action) => onProcessArticleSection(orbit.id, index, action, section.content)}
                    onPreferTopic={() => onPreferTopic(section.heading)}
                    onMuteTopic={() => onMuteTopic(section.heading)}
                />
            ))}
        </div>
    );
};

export default OrbitArticle;
// FIX: Removed redundant export of SimpleMarkdown, which was already exported inline.
// This resolves the "Cannot redeclare exported variable" error.
