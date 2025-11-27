import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { UserProfile } from '../types';
import { ChatIcon } from './icons';
import { SimpleMarkdown } from './BriefingArticle';
import { LoadingSpinner } from './LoadingSpinner';

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  console.error("API_KEY environment variable not set.");
}

interface ChatbotProps {
    userProfile: UserProfile;
}

interface Message {
    id: string;
    text: string;
    sender: 'user' | 'bot';
}

const Chatbot: React.FC<ChatbotProps> = ({ userProfile }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const chatRef = useRef<Chat | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen) {
            const ai = new GoogleGenAI({ apiKey: API_KEY });
            const systemInstruction = `You are a helpful AI assistant for a user named ${userProfile.name} in an app called Orbit. 
            The user's interests are: ${userProfile.interests.join(', ')}. 
            Their goals are: money - ${userProfile.goals.money}, life - ${userProfile.goals.life}.
            Be concise and helpful.`;
            
            chatRef.current = ai.chats.create({
                model: 'gemini-3-pro-preview',
                config: { systemInstruction },
            });
            setMessages([{ id: 'intro', sender: 'bot', text: `Hi ${userProfile.name}! How can I help you today?`}]);
        }
    }, [isOpen, userProfile]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || !chatRef.current || isLoading) return;

        const userMessage: Message = { id: crypto.randomUUID(), text: input, sender: 'user' };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        const botMessageId = crypto.randomUUID();
        setMessages(prev => [...prev, { id: botMessageId, text: '', sender: 'bot' }]);
        
        try {
            const stream = await chatRef.current.sendMessageStream({ message: input });
            let currentText = '';
            for await (const chunk of stream) {
                 const c = chunk as GenerateContentResponse
                 currentText += c.text;
                 setMessages(prev => prev.map(msg => msg.id === botMessageId ? { ...msg, text: currentText } : msg));
            }
        } catch (error) {
            console.error("Chat error:", error);
            setMessages(prev => prev.map(msg => msg.id === botMessageId ? { ...msg, text: "Sorry, I encountered an error." } : msg));
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 bg-indigo-600 text-white rounded-full p-4 shadow-lg hover:bg-indigo-500 transition-transform transform hover:scale-110 z-50"
                aria-label="Open chat"
            >
                <ChatIcon className="w-8 h-8" />
            </button>
        );
    }

    return (
        <div className="fixed bottom-6 right-6 w-[calc(100%-3rem)] sm:w-96 h-[70vh] flex flex-col bg-gray-800/80 backdrop-blur-lg border border-gray-700 rounded-2xl shadow-2xl z-50">
            <header className="flex items-center justify-between p-4 border-b border-gray-700">
                <h3 className="text-lg font-bold text-white">AI Assistant</h3>
                <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white">&times;</button>
            </header>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs md:max-w-sm px-4 py-2 rounded-2xl ${msg.sender === 'user' ? 'bg-indigo-600 text-white rounded-br-lg' : 'bg-gray-700 text-gray-200 rounded-bl-lg'}`}>
                            {msg.sender === 'bot' && msg.text === '' ? <LoadingSpinner /> : <SimpleMarkdown content={msg.text} />}
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>
            <div className="p-4 border-t border-gray-700">
                <div className="flex space-x-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && !isLoading && handleSend()}
                        placeholder="Ask anything..."
                        className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
                        disabled={isLoading}
                    />
                    <button onClick={handleSend} disabled={isLoading || !input.trim()} className="bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-indigo-500 transition disabled:bg-gray-600">
                        Send
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Chatbot;
