
import React, { useState, useRef, useEffect } from 'react';
import { PlayIcon, PauseIcon, VolumeUpIcon, VolumeOffIcon, SpeedIcon } from './icons';
import { decode, decodeAudioData } from '../utils/audio';


const PodcastPlayer: React.FC<{ audioUrl: string }> = ({ audioUrl }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isAudioReady, setIsAudioReady] = useState(false);

  const playbackRates = [0.8, 1, 1.2, 1.5, 2];

  useEffect(() => {
    const processAudio = async () => {
        try {
            const base64Data = audioUrl.split(',')[1];
            if (!base64Data) return;
            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
            const decodedBytes = decode(base64Data);
            const audioBuffer = await decodeAudioData(decodedBytes, audioContext, 24000, 1);
            
            const wavBuffer = audioBufferToWav(audioBuffer);
            const blob = new Blob([wavBuffer], { type: 'audio/wav' });
            const url = URL.createObjectURL(blob);
            
            if (audioRef.current) {
                audioRef.current.src = url;
            }
            setIsAudioReady(true);
        } catch (error) {
            console.error("Failed to process audio:", error);
        }
    };
    processAudio();
  }, [audioUrl]);


  const audioBufferToWav = (buffer: AudioBuffer) => {
    let numOfChan = buffer.numberOfChannels,
        length = buffer.length * numOfChan * 2 + 44,
        bufferArr = new ArrayBuffer(length),
        view = new DataView(bufferArr),
        channels = [], i, sample,
        offset = 0,
        pos = 0;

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
    function setUint16(data: number) { view.setUint16(pos, data, true); pos += 2; }
    function setUint32(data: number) { view.setUint32(pos, data, true); pos += 4; }
  };


  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    
    const setAudioData = () => { setDuration(audio.duration); setCurrentTime(audio.currentTime); };
    const setAudioTime = () => setCurrentTime(audio.currentTime);

    audio.addEventListener('loadeddata', setAudioData);
    audio.addEventListener('timeupdate', setAudioTime);
    audio.playbackRate = playbackRate;

    return () => {
      audio.removeEventListener('loadeddata', setAudioData);
      audio.removeEventListener('timeupdate', setAudioTime);
    }
  }, [isAudioReady, playbackRate]);

  const togglePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) audioRef.current.pause();
      else audioRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (audioRef.current) {
      audioRef.current.currentTime = Number(e.target.value);
      setCurrentTime(Number(e.target.value));
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = Number(e.target.value);
    if(audioRef.current) audioRef.current.volume = newVolume;
    setVolume(newVolume);
    if (newVolume > 0) setIsMuted(false);
  };

  const toggleMute = () => {
      if(audioRef.current){ audioRef.current.muted = !isMuted; setIsMuted(!isMuted); }
  };

  const cyclePlaybackRate = () => {
    const currentIndex = playbackRates.indexOf(playbackRate);
    const nextIndex = (currentIndex + 1) % playbackRates.length;
    setPlaybackRate(playbackRates[nextIndex]);
  };

  const formatTime = (time: number) => {
    if (isNaN(time) || time === Infinity) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30">
      <div className="bg-gray-800/80 backdrop-blur-lg border-t border-gray-700 p-4 mx-auto max-w-4xl md:rounded-t-lg">
        <audio ref={audioRef} onEnded={() => setIsPlaying(false)} onPlay={() => setIsPlaying(true)} onPause={() => setIsPlaying(false)}></audio>
        <div className="flex items-center space-x-4">
          <button onClick={togglePlayPause} disabled={!isAudioReady} className="p-2 bg-indigo-600 text-white rounded-full disabled:bg-gray-600 disabled:cursor-not-allowed">
            {isPlaying ? <PauseIcon className="w-6 h-6" /> : <PlayIcon className="w-6 h-6" />}
          </button>
          <div className="text-sm text-gray-400 w-10 text-center">{formatTime(currentTime)}</div>
          <input type="range" min="0" max={duration || 0} value={currentTime} onChange={handleProgressChange} disabled={!isAudioReady}
            className="w-full h-1.5 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-indigo-500" />
          <div className="text-sm text-gray-400 w-10 text-center">{formatTime(duration)}</div>
          <div className="flex items-center space-x-2">
            <button onClick={cyclePlaybackRate} className="text-gray-400 hover:text-white relative p-1">
                <SpeedIcon className="w-5 h-5" />
                <span className="absolute -top-1 -right-2 text-xs font-bold text-indigo-300">{playbackRate}x</span>
            </button>
            <button onClick={toggleMute} className="text-gray-400 hover:text-white p-1">
              {isMuted || volume === 0 ? <VolumeOffIcon className="w-5 h-5" /> : <VolumeUpIcon className="w-5 h-5" />}
            </button>
            <input type="range" min="0" max="1" step="0.01" value={isMuted ? 0 : volume} onChange={handleVolumeChange} className="w-20 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-indigo-500"/>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PodcastPlayer;
