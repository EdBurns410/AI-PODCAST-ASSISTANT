import React from 'react';

const AudioWaveform: React.FC = () => {
    return (
        <div className="bg-gray-800/50 p-6 rounded-2xl border border-gray-700/50 backdrop-blur-sm h-48 flex justify-center items-end space-x-2">
             <style>
                {`
                    @keyframes wave {
                        0% { transform: scaleY(0.1); }
                        50% { transform: scaleY(1); }
                        100% { transform: scaleY(0.1); }
                    }
                `}
            </style>
            {[0.5, 0.3, 0.6, 0.4, 0.7, 0.2, 0.5, 0.3, 0.6, 0.4, 0.7, 0.2, 0.5, 0.3, 0.6].map((_, i) => (
                <div
                    key={i}
                    className="w-2.5 bg-gradient-to-t from-indigo-500 to-purple-500 rounded-full"
                    style={{
                        height: `100%`,
                        animation: `wave 1.5s ease-in-out infinite`,
                        animationDelay: `${i * 0.1}s`,
                        transformOrigin: 'bottom',
                    }}
                />
            ))}
        </div>
    );
};

export default AudioWaveform;
