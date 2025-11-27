import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Blob } from '@google/genai';
import { decode, decodeAudioData, encode, createBlob } from '../utils/audio';

const API_KEY = process.env.API_KEY;

type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'error';
// FIX: Add isFinal property to the Transcription type to align with the API response.
type Transcription = { id: string; speaker: 'user' | 'bot'; text: string; isFinal: boolean };

const LiveConversation: React.FC = () => {
    const [connectionState, setConnectionState] = useState<ConnectionState>('disconnected');
    const [transcriptions, setTranscriptions] = useState<Transcription[]>([]);
    const sessionPromiseRef = useRef<Promise<any> | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
    const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
    const outputAudioContextRef = useRef<AudioContext | null>(null);
    const nextStartTimeRef = useRef(0);
    const sourcesRef = useRef(new Set<AudioBufferSourceNode>());
    
    const stopConversation = () => {
        if (sessionPromiseRef.current) {
            sessionPromiseRef.current.then(session => session.close());
            sessionPromiseRef.current = null;
        }
        if (scriptProcessorRef.current) {
            scriptProcessorRef.current.disconnect();
            scriptProcessorRef.current = null;
        }
        if (mediaStreamSourceRef.current) {
            mediaStreamSourceRef.current.disconnect();
            mediaStreamSourceRef.current = null;
        }
        setConnectionState('disconnected');
    };

    const startConversation = async () => {
        if (connectionState !== 'disconnected') return;
        setConnectionState('connecting');
        setTranscriptions([]);

        let currentInputId = crypto.randomUUID();
        let currentInputText = '';
        let currentOutputId = '';
        let currentOutputText = '';

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const ai = new GoogleGenAI({ apiKey: API_KEY });

            sessionPromiseRef.current = ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                callbacks: {
                    onopen: () => {
                        setConnectionState('connected');
                        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
                        outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
                        
                        mediaStreamSourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
                        scriptProcessorRef.current = audioContextRef.current.createScriptProcessor(4096, 1, 1);
                        
                        scriptProcessorRef.current.onaudioprocess = (audioProcessingEvent) => {
                            const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                            const pcmBlob = createBlob(inputData);
                            if (sessionPromiseRef.current) {
                                sessionPromiseRef.current.then((session) => {
                                    session.sendRealtimeInput({ media: pcmBlob });
                                });
                            }
                        };
                        mediaStreamSourceRef.current.connect(scriptProcessorRef.current);
                        scriptProcessorRef.current.connect(audioContextRef.current.destination);
                    },
                    onmessage: async (message: LiveServerMessage) => {
                        // Handle transcription
                        if (message.serverContent?.inputTranscription) {
                            const { text, isFinal } = message.serverContent.inputTranscription;
                            currentInputText += text;
                            setTranscriptions(prev => prev.find(t => t.id === currentInputId) 
                                ? prev.map(t => t.id === currentInputId ? { ...t, text: currentInputText, isFinal } : t)
                                : [...prev, { id: currentInputId, speaker: 'user', text: currentInputText, isFinal }]
                            );
                        }
                        if (message.serverContent?.outputTranscription) {
                            const { text, isFinal } = message.serverContent.outputTranscription;
                            if (!currentOutputId) currentOutputId = crypto.randomUUID();
                            currentOutputText += text;
                             setTranscriptions(prev => prev.find(t => t.id === currentOutputId) 
                                ? prev.map(t => t.id === currentOutputId ? { ...t, text: currentOutputText, isFinal } : t)
                                : [...prev, { id: currentOutputId, speaker: 'bot', text: currentOutputText, isFinal }]
                            );
                        }
                        if (message.serverContent?.turnComplete) {
                            currentInputId = crypto.randomUUID();
                            currentInputText = '';
                            currentOutputId = '';
                            currentOutputText = '';
                        }
                        
                        // Handle audio
                        const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData.data;
                        if (base64Audio && outputAudioContextRef.current) {
                            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContextRef.current.currentTime);
                            const audioBuffer = await decodeAudioData(decode(base64Audio), outputAudioContextRef.current, 24000, 1);
                            const source = outputAudioContextRef.current.createBufferSource();
                            source.buffer = audioBuffer;
                            source.connect(outputAudioContextRef.current.destination);
                            source.addEventListener('ended', () => sourcesRef.current.delete(source));
                            source.start(nextStartTimeRef.current);
                            nextStartTimeRef.current += audioBuffer.duration;
                            sourcesRef.current.add(source);
                        }
                    },
                    onerror: (e: ErrorEvent) => {
                        console.error('Live connection error:', e);
                        setConnectionState('error');
                    },
                    onclose: (e: CloseEvent) => {
                       stopConversation();
                    },
                },
                config: {
                    responseModalities: [Modality.AUDIO],
                    inputAudioTranscription: {},
                    outputAudioTranscription: {},
                    speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
                },
            });

        } catch (error) {
            console.error("Failed to start conversation:", error);
            setConnectionState('error');
        }
    };

    const handleButtonClick = () => {
        if (connectionState === 'disconnected' || connectionState === 'error') {
            startConversation();
        } else {
            stopConversation();
        }
    };
    
    const getButtonState = () => {
        switch (connectionState) {
            case 'connected': return { text: 'Stop Conversation', color: 'bg-red-600 hover:bg-red-500' };
            case 'connecting': return { text: 'Connecting...', color: 'bg-gray-600', disabled: true };
            case 'error': return { text: 'Try Again', color: 'bg-yellow-600 hover:bg-yellow-500' };
            case 'disconnected':
            default: return { text: 'Start Conversation', color: 'bg-indigo-600 hover:bg-indigo-500' };
        }
    };

    const buttonState = getButtonState();

    return (
        <div className="max-w-4xl mx-auto flex flex-col h-full">
            <div className="text-center">
                <h1 className="text-4xl font-bold text-white mb-2">Live Conversation</h1>
                <p className="text-lg text-gray-400 mb-8">Speak directly with Orbit's AI in real-time.</p>
            </div>

            <div className="flex-grow bg-gray-800/50 p-6 rounded-lg border border-gray-700 space-y-4 overflow-y-auto">
                {transcriptions.map(t => (
                    <div key={t.id} className={`${t.speaker === 'user' ? 'text-indigo-300' : 'text-gray-200'}`}>
                        <span className="font-bold capitalize">{t.speaker}: </span>
                        <span className={t.isFinal ? '' : 'italic text-gray-400'}>{t.text}</span>
                    </div>
                ))}
                 {connectionState === 'connecting' && <p className="text-gray-400 italic">Connecting to live service...</p>}
                 {connectionState === 'connected' && transcriptions.length === 0 && <p className="text-gray-400 italic">Connected. Start speaking...</p>}
            </div>

            <div className="pt-6 text-center">
                <button
                    onClick={handleButtonClick}
                    disabled={buttonState.disabled}
                    className={`text-white font-bold py-3 px-8 rounded-lg text-lg transition-colors shadow-lg disabled:cursor-not-allowed ${buttonState.color}`}
                >
                    {buttonState.text}
                </button>
                 {connectionState === 'error' && <p className="text-red-400 mt-2 text-sm">A connection error occurred.</p>}
            </div>
        </div>
    );
};

export default LiveConversation;