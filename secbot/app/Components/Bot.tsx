'use client';

import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from "react-markdown";
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/lib/store/store';
import { addMessage } from '@/lib/store/features/chatSlice';

export default function Bot() {
    const dispatch = useDispatch();
    const messages = useSelector((state: RootState) => state.chat.messages);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const sendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMessage = input;
        dispatch(addMessage({ role: 'user', content: userMessage }));
        setInput('');
        setLoading(true);

        try {
            const res = await fetch('http://localhost:5000/api/input/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}` // Uncomment if you want to protect this route
                },
                body: JSON.stringify({ input: userMessage }),
            });

            const data = await res.json();

            if (res.ok) {
                const aiContent =
                    data?.data?.response?.data?.content ?? 'No response content';

                dispatch(addMessage({ role: 'bot', content: aiContent }));
            } else {
                dispatch(addMessage({
                    role: 'bot',
                    content: 'Error: ' + (data?.message || 'Failed to get response')
                }));
            }

            // eslint-disable-next-line @typescript-eslint/no-unused-vars
        } catch (error) {
            dispatch(addMessage({ role: 'ai', content: 'Error: Could not connect to server' }));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-150 w-full max-w-4xl bg-gray-900 rounded-2xl shadow-2xl border border-gray-800 overflow-hidden">
            {/* Header */}
            <div className="p-4 bg-gray-800 border-b border-gray-700 flex items-center justify-between">
                <h2 className="text-xl font-semibold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    AI Assistant
                </h2>
                <div className="flex space-x-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-900/50 backdrop-blur-sm">
                {messages.length === 0 && (
                    <div className="text-center text-gray-500 mt-20">
                        <p className="text-lg">👋 Hello! How can I help you today?</p>
                    </div>
                )}

                {messages.map((m, index) => (
                    <div
                        key={index}
                        className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div
                            className={`max-w-[80%] p-4 rounded-2xl ${m.role === 'user'
                                ? 'bg-blue-600 text-white rounded-tr-sm'
                                : 'bg-gray-800 text-gray-200 border border-gray-700 rounded-tl-sm'
                                }`}
                        >
                            <div className="prose prose-sm max-w-none">
                                <ReactMarkdown>{m.content}</ReactMarkdown>
                            </div>



                        </div>
                    </div>
                ))}
                {loading && (
                    <div className="flex justify-start">
                        <div className="bg-gray-800 p-4 rounded-2xl rounded-tl-sm border border-gray-700">
                            <div className="flex space-x-2">
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={sendMessage} className="p-4 bg-gray-800 border-t border-gray-700">
                <div className="flex space-x-4">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Type your message..."
                        className="flex-1 bg-gray-900 text-white px-4 py-3 rounded-xl border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-500"
                        disabled={loading}
                    />
                    <button
                        type="submit"
                        disabled={loading || !input.trim()}
                        className="bg-blue-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                        Send
                    </button>
                </div>
            </form>
        </div>
    );
}
