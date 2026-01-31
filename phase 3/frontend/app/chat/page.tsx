'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Toaster, toast } from 'react-hot-toast';
import { getCurrentUser, signOut, User } from '@/lib/auth';

interface Message {
    id: number;
    role: 'user' | 'assistant';
    content: string;
    created_at: string;
}

interface ChatResponse {
    conversation_id: number;
    response: string;
    tool_calls: any[];
}

export default function ChatPage() {
    const [user, setUser] = useState<User | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [conversationId, setConversationId] = useState<number | null>(null);
    const router = useRouter();

    useEffect(() => {
        const currentUser = getCurrentUser();
        if (!currentUser) {
            router.push('/');
            return;
        }
        setUser(currentUser);
    }, [router]);

    const sendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !input.trim() || loading) return;

        const userMessage = input.trim();
        setInput('');
        setLoading(true);

        // Add user message to UI immediately
        const tempUserMsg: Message = {
            id: Date.now(),
            role: 'user',
            content: userMessage,
            created_at: new Date().toISOString()
        };
        setMessages(prev => [...prev, tempUserMsg]);

        try {
            const token = localStorage.getItem('auth_token');
            const response = await fetch(`http://localhost:8000/api/${user.id}/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    conversation_id: conversationId,
                    message: userMessage
                })
            });

            if (!response.ok) {
                throw new Error('Failed to send message');
            }

            const data: ChatResponse = await response.json();

            // Update conversation ID if new
            if (!conversationId) {
                setConversationId(data.conversation_id);
            }

            // Add assistant message
            const assistantMsg: Message = {
                id: Date.now() + 1,
                role: 'assistant',
                content: data.response,
                created_at: new Date().toISOString()
            };
            setMessages(prev => [...prev, assistantMsg]);

            // Show success toast if tools were called
            if (data.tool_calls && data.tool_calls.length > 0) {
                toast.success('Action completed!', {
                    icon: '✨',
                    style: {
                        background: '#111111',
                        color: '#fff',
                        border: '1px solid #374151',
                    },
                });
            }
        } catch (error) {
            console.error('Failed to send message:', error);
            toast.error('Failed to send message');
            // Remove the temporary user message on error
            setMessages(prev => prev.filter(m => m.id !== tempUserMsg.id));
        } finally {
            setLoading(false);
        }
    };

    const handleSignOut = () => {
        signOut();
        router.push('/');
    };

    const startNewConversation = () => {
        setConversationId(null);
        setMessages([]);
        toast('Started new conversation', {
            icon: '🆕',
            style: {
                background: '#111111',
                color: '#fff',
                border: '1px solid #374151',
            },
        });
    };

    return (
        <div className="min-h-screen bg-[#0A0A0A] flex flex-col">
            <Toaster position="top-right" />

            {/* Grid background */}
            <div className="fixed inset-0 bg-[linear-gradient(to_right,#1a1a1a_1px,transparent_1px),linear-gradient(to_bottom,#1a1a1a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)] opacity-50"></div>

            {/* Header */}
            <header className="relative border-b border-gray-800/50 glass-enhanced sticky top-0 z-50">
                <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="relative group">
                            <div className="absolute inset-0 bg-gradient-to-br from-violet-500 to-blue-500 rounded-lg blur-md opacity-50 group-hover:opacity-75 transition-opacity"></div>
                            <div className="relative w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center">
                                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                                </svg>
                            </div>
                        </div>
                        <div>
                            <h1 className="text-lg font-semibold gradient-text">Todo AI Chat</h1>
                            <p className="text-xs text-gray-500">{user?.name || user?.email}</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={startNewConversation}
                            className="px-4 py-2 text-sm text-gray-400 hover:text-white border border-gray-800 hover:border-gray-700 rounded-lg transition-all hover:bg-gray-900/50"
                        >
                            New Chat
                        </button>
                        <button
                            onClick={() => router.push('/dashboard')}
                            className="px-4 py-2 text-sm text-gray-400 hover:text-white border border-gray-800 hover:border-gray-700 rounded-lg transition-all hover:bg-gray-900/50"
                        >
                            Dashboard
                        </button>
                        <button
                            onClick={handleSignOut}
                            className="px-4 py-2 text-sm text-gray-400 hover:text-white border border-gray-800 hover:border-gray-700 rounded-lg transition-all hover:bg-gray-900/50"
                        >
                            Sign Out
                        </button>
                    </div>
                </div>
            </header>

            {/* Chat Container */}
            <main className="relative flex-1 flex flex-col max-w-4xl w-full mx-auto px-6 py-8">
                {/* Messages */}
                <div className="flex-1 overflow-y-auto mb-6 space-y-4">
                    {messages.length === 0 ? (
                        <div className="flex items-center justify-center h-full">
                            <div className="text-center animate-fade-in-up">
                                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-violet-500/10 to-blue-500/10 flex items-center justify-center mx-auto mb-4">
                                    <svg className="w-10 h-10 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                                    </svg>
                                </div>
                                <p className="text-gray-400 text-lg font-medium mb-2">Start a conversation</p>
                                <p className="text-gray-600 text-sm mb-4">Try asking me to:</p>
                                <div className="space-y-2 text-left max-w-md mx-auto">
                                    <div className="glass-enhanced rounded-lg p-3 text-sm text-gray-400">
                                        "Add a task to buy groceries"
                                    </div>
                                    <div className="glass-enhanced rounded-lg p-3 text-sm text-gray-400">
                                        "Show me all my tasks"
                                    </div>
                                    <div className="glass-enhanced rounded-lg p-3 text-sm text-gray-400">
                                        "Mark task 1 as complete"
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        messages.map((message, index) => (
                            <div
                                key={message.id}
                                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-slide-up`}
                                style={{ animationDelay: `${index * 0.05}s` }}
                            >
                                <div className={`max-w-[80%] ${message.role === 'user' ? 'order-2' : 'order-1'}`}>
                                    <div className={`rounded-2xl px-4 py-3 ${message.role === 'user'
                                            ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white'
                                            : 'glass-enhanced text-gray-200'
                                        }`}>
                                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                                    </div>
                                    <p className="text-xs text-gray-600 mt-1 px-2">
                                        {new Date(message.created_at).toLocaleTimeString()}
                                    </p>
                                </div>
                            </div>
                        ))
                    )}
                    {loading && (
                        <div className="flex justify-start animate-fade-in-up">
                            <div className="glass-enhanced rounded-2xl px-4 py-3">
                                <div className="flex gap-1">
                                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Input */}
                <form onSubmit={sendMessage} className="relative">
                    <div className="glass-enhanced rounded-2xl p-4 flex gap-3">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask me to manage your tasks..."
                            disabled={loading}
                            className="flex-1 bg-transparent text-white placeholder-gray-500 outline-none disabled:opacity-50"
                        />
                        <button
                            type="submit"
                            disabled={loading || !input.trim()}
                            className="px-6 py-2 bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white rounded-xl font-medium transition-all shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Sending...' : 'Send'}
                        </button>
                    </div>
                </form>
            </main>
        </div>
    );
}
