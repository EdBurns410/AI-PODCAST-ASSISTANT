import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { LoadingSpinner } from './LoadingSpinner';

const API_KEY = process.env.API_KEY;

const loadingMessages = [
    "Warming up the cameras...",
    "Adjusting the lighting...",
    "Directing the digital actors...",
    "Rendering the first scene...",
    "Processing visual effects...",
    "Adding the final touches...",
    "Your video is almost ready!",
];

const VideoStudio = () => {
    const [prompt, setPrompt] = useState('');
    const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState(loadingMessages[0]);
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [apiKeySelected, setApiKeySelected] = useState(false);

    useEffect(() => {
        const checkApiKey = async () => {
            if (window.aistudio && await window.aistudio.hasSelectedApiKey()) {
                setApiKeySelected(true);
            }
        };
        checkApiKey();
    }, []);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isLoading) {
            let i = 0;
            interval = setInterval(() => {
                i = (i + 1) % loadingMessages.length;
                setLoadingMessage(loadingMessages[i]);
            }, 3000);
        }
        return () => clearInterval(interval);
    }, [isLoading]);

    const handleSelectKey = async () => {
        if (window.aistudio) {
            await window.aistudio.openSelectKey();
            setApiKeySelected(true); // Assume success to avoid race condition
        }
    };

    const handleGenerate = async () => {
        if (!prompt.trim() || isLoading) return;
        setIsLoading(true);
        setError(null);
        setVideoUrl(null);
        setLoadingMessage(loadingMessages[0]);

        try {
            const ai = new GoogleGenAI({ apiKey: API_KEY });
            let operation = await ai.models.generateVideos({
                model: 'veo-3.1-fast-generate-preview',
                prompt: prompt,
                config: {
                    numberOfVideos: 1,
                    resolution: '720p',
                    aspectRatio: aspectRatio,
                }
            });

            while (!operation.done) {
                await new Promise(resolve => setTimeout(resolve, 5000));
                operation = await ai.operations.getVideosOperation({ operation: operation });
            }

            const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
            if (downloadLink) {
                const response = await fetch(`${downloadLink}&key=${API_KEY}`);
                const blob = await response.blob();
                const url = URL.createObjectURL(blob);
                setVideoUrl(url);
            } else {
                throw new Error("Video generation completed, but no download link was found.");
            }

        } catch (e: any) {
            console.error("Video generation error:", e);
            let errorMessage = e.message || "An unknown error occurred during video generation.";
            if (errorMessage.includes("Requested entity was not found.")) {
                errorMessage = "API Key not found or invalid. Please select a valid key.";
                setApiKeySelected(false);
            }
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    if (!apiKeySelected) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center">
                <h2 className="text-2xl font-bold mb-4">API Key Required for Video Generation</h2>
                <p className="text-gray-400 mb-6 max-w-md">The Veo video generation model requires you to select your own API key. This helps manage resource allocation for this powerful feature.</p>
                <button onClick={handleSelectKey} className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                    Select API Key
                </button>
                <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-sm text-indigo-400 hover:underline mt-4">Learn more about billing</a>
            </div>
        )
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div>
                <h1 className="text-4xl font-bold text-white mb-2">Video Generation Studio</h1>
                <p className="text-lg text-gray-400">Bring your ideas to life. Describe a scene and watch it become a video.</p>
            </div>

            <div className="bg-gray-800/50 p-6 rounded-lg border border-gray-700 space-y-4">
                <div>
                    <label htmlFor="prompt" className="block text-lg font-semibold text-gray-200 mb-2">Prompt</label>
                    <textarea
                        id="prompt"
                        rows={4}
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="e.g., A majestic whale swimming through a sea of clouds"
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
                        disabled={isLoading}
                    />
                </div>
                <div>
                    <h3 className="block text-lg font-semibold text-gray-200 mb-2">Aspect Ratio</h3>
                    <div className="grid grid-cols-2 gap-3">
                        <button
                            onClick={() => setAspectRatio('16:9')}
                            className={`p-4 rounded-lg border-2 text-center transition ${aspectRatio === '16:9' ? 'bg-indigo-600 border-indigo-500' : 'bg-gray-700 border-gray-600 hover:border-indigo-500'}`}
                            disabled={isLoading}
                        >
                            <span className="font-semibold">16:9 Landscape</span>
                        </button>
                        <button
                            onClick={() => setAspectRatio('9:16')}
                            className={`p-4 rounded-lg border-2 text-center transition ${aspectRatio === '9:16' ? 'bg-indigo-600 border-indigo-500' : 'bg-gray-700 border-gray-600 hover:border-indigo-500'}`}
                            disabled={isLoading}
                        >
                            <span className="font-semibold">9:16 Portrait</span>
                        </button>
                    </div>
                </div>
                <button onClick={handleGenerate} disabled={isLoading || !prompt.trim()} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-gray-600">
                    {isLoading ? 'Generating...' : 'Generate Video'}
                </button>
            </div>
            
            {isLoading && (
                <div className="text-center p-8 bg-gray-800/50 rounded-lg border-2 border-dashed border-gray-700">
                    <div className="flex items-center justify-center space-x-3">
                        <LoadingSpinner />
                        <p className="text-lg text-gray-300">{loadingMessage}</p>
                    </div>
                    <p className="text-sm text-gray-500 mt-2">Video generation can take a few minutes. Please be patient.</p>
                </div>
            )}
            
            {error && (
                <div className="p-4 bg-red-500/20 border border-red-500 text-red-300 rounded-lg">
                    <p className="font-semibold">Error:</p>
                    <p>{error}</p>
                </div>
            )}

            {videoUrl && (
                <div>
                    <h2 className="text-2xl font-bold mb-4">Your Generated Video</h2>
                    <video src={videoUrl} controls autoPlay loop className="w-full rounded-lg" />
                </div>
            )}
        </div>
    );
};

export default VideoStudio;