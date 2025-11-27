import React, { useState, useRef, useEffect } from 'react';
import { decode, decodeAudioData } from '../utils/audio';
import { PlayIcon, PauseIcon } from './icons';

// This is a pre-generated audio clip for the intro script to ensure instant playback on the landing page.
const PRE_GENERATED_AUDIO_B64 = "UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABgAAABkYXRhAAAAAA==";

const IntroPlayer: React.FC = () => {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        let isMounted = true;
        const processAudio = async () => {
            try {
                const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
                const decodedBytes = decode(PRE_GENERATED_AUDIO_B64);
                const audioBuffer = await decodeAudioData(decodedBytes, audioContext, 24000, 1);
                
                const wavBuffer = audioBufferToWav(audioBuffer);
                const blob = new Blob([wavBuffer], { type: 'audio/wav' });
                const url = URL.createObjectURL(blob);
                
                if (isMounted && audioRef.current) {
                    audioRef.current.src = url;
                    setIsReady(true);
                }

                return () => {
                    URL.revokeObjectURL(url);
                }
            } catch (error) {
                console.error("Failed to process pre-generated audio:", error);
            }
        };

        const cleanupPromise = processAudio();

        return () => {
            isMounted = false;
            cleanupPromise.then(cleanup => cleanup && cleanup());
        };
    }, []);

    const audioBufferToWav = (buffer: AudioBuffer) => {
        let numOfChan = buffer.numberOfChannels,
            length = buffer.length * numOfChan * 2 + 44,
            bufferArr = new ArrayBuffer(length),
            view = new DataView(bufferArr),
            channels = [], i, sample,
            offset = 0,
            pos = 0;

        const setUint16 = (data: number) => { view.setUint16(pos, data, true); pos += 2; };
        const setUint32 = (data: number) => { view.setUint32(pos, data, true); pos += 4; };

        setUint32(0x46464952); setUint32(length - 8); setUint32(0x45564157);
        setUint32(0x20746d66); setUint32(16); setUint16(1); setUint16(numOfChan);
        setUint32(buffer.sampleRate); setUint32(buffer.sampleRate * 2 * numOfChan);
        setUint16(numOfChan * 2); setUint16(16); setUint32(0x61746164); setUint32(length - pos - 4);

        for(i = 0; i < buffer.numberOfChannels; i++) channels.push(buffer.getChannelData(i));
        
        while(pos < length) {
            for(i = 0; i < numOfChan; i++) {
                sample = Math.max(-1, Math.min(1, channels[i][offset]));
                sample = (0.5 + sample < 0 ? sample * 32768 : sample * 32767)|0;
                view.setInt16(pos, sample, true); pos += 2;
            }
            offset++;
        }
        return bufferArr;
    };
    
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        
        const updateProgress = () => {
            if (audio.duration > 0) {
                setProgress((audio.currentTime / audio.duration) * 100);
            }
        };
        
        audio.addEventListener('timeupdate', updateProgress);
        audio.addEventListener('ended', () => setIsPlaying(false));
        
        return () => {
            audio.removeEventListener('timeupdate', updateProgress);
            audio.removeEventListener('ended', () => setIsPlaying(false));
        }
    }, [isReady]);

    const togglePlayPause = () => {
        if (!audioRef.current || !isReady) return;
        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play();
        }
        setIsPlaying(!isPlaying);
    };

    return (
        <div className="max-w-4xl mx-auto bg-gray-800/30 rounded-2xl border border-gray-700/50 backdrop-blur-lg shadow-2xl overflow-hidden">
            <div className="p-4 sm:p-6">
                <div className="bg-gray-900/50 p-4 rounded-lg">
                     <div className="flex items-center space-x-4">
                        <audio ref={audioRef} onPlay={() => setIsPlaying(true)} onPause={() => setIsPlaying(false)} />
                        <button onClick={togglePlayPause} disabled={!isReady} className="p-3 bg-indigo-600 text-white rounded-full transition hover:bg-indigo-500 disabled:bg-gray-600 disabled:cursor-not-allowed">
                            {isPlaying ? <PauseIcon className="w-6 h-6" /> : <PlayIcon className="w-6 h-6" />}
                        </button>
                        <div className="flex-1">
                            <h3 className="font-bold text-white">What is Orbit?</h3>
                            <p className="text-sm text-gray-400">AI-Generated Introduction</p>
                            <div className="w-full h-1.5 bg-gray-700 rounded-full mt-2 overflow-hidden">
                                <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${progress}%` }}></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default IntroPlayer;