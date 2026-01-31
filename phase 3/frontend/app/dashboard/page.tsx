'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Toaster, toast } from 'react-hot-toast';
import confetti from 'canvas-confetti';
import { getCurrentUser, signOut, User } from '@/lib/auth';
import {
    getTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion,
    Task,
} from '@/lib/api';

export default function Dashboard() {
    const [user, setUser] = useState<User | null>(null);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [newTaskDescription, setNewTaskDescription] = useState('');
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
    const [showAddTask, setShowAddTask] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const currentUser = getCurrentUser();
        if (!currentUser) {
            router.push('/');
            return;
        }
        setUser(currentUser);
        loadTasks(currentUser.id);
    }, [router]);

    const loadTasks = async (userId: string) => {
        try {
            const data = await getTasks(userId);
            setTasks(data);
        } catch (error) {
            console.error('Failed to load tasks:', error);
            toast.error('Failed to load tasks');
        } finally {
            setLoading(false);
        }
    };

    const triggerConfetti = () => {
        const count = 200;
        const defaults = { origin: { y: 0.7 }, zIndex: 9999 };
        function fire(particleRatio: number, opts: any) {
            confetti({ ...defaults, ...opts, particleCount: Math.floor(count * particleRatio) });
        }
        fire(0.25, { spread: 26, startVelocity: 55 });
        fire(0.2, { spread: 60 });
        fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
        fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
        fire(0.1, { spread: 120, startVelocity: 45 });
    };

    const handleCreateTask = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !newTaskTitle.trim()) return;

        try {
            const task = await createTask(user.id, {
                title: newTaskTitle,
                description: newTaskDescription,
            });
            setTasks([task, ...tasks]);
            setNewTaskTitle('');
            setNewTaskDescription('');
            setShowAddTask(false);
            toast.success('Task created!', { icon: '✨' });
        } catch (error) {
            console.error('Failed to create task:', error);
            toast.error('Failed to create task');
        }
    };

    const handleToggleComplete = async (task: Task) => {
        if (!user) return;
        try {
            const updated = await toggleTaskCompletion(user.id, task.id);
            setTasks(tasks.map((t) => (t.id === task.id ? updated : t)));
            if (updated.completed) {
                triggerConfetti();
                toast.success('Task completed! 🎉');
            }
        } catch (error) {
            console.error('Failed to toggle task:', error);
            toast.error('Failed to update task');
        }
    };

    const handleDeleteTask = async (taskId: number) => {
        if (!user) return;
        try {
            await deleteTask(user.id, taskId);
            setTasks(tasks.filter((t) => t.id !== taskId));
            toast.success('Task deleted', { icon: '🗑️' });
        } catch (error) {
            console.error('Failed to delete task:', error);
            toast.error('Failed to delete task');
        }
    };

    const handleUpdateTask = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !editingTask) return;
        try {
            const updated = await updateTask(user.id, editingTask.id, {
                title: editingTask.title,
                description: editingTask.description,
            });
            setTasks(tasks.map((t) => (t.id === editingTask.id ? updated : t)));
            setEditingTask(null);
            toast.success('Task updated!', { icon: '✏️' });
        } catch (error) {
            console.error('Failed to update task:', error);
            toast.error('Failed to update task');
        }
    };

    const handleSignOut = () => {
        signOut();
        router.push('/');
        toast('Signed out successfully', { icon: '👋' });
    };

    const filteredTasks = tasks.filter(task => {
        if (filter === 'active') return !task.completed;
        if (filter === 'completed') return task.completed;
        return true;
    });

    const completedCount = tasks.filter(t => t.completed).length;
    const activeCount = tasks.length - completedCount;
    const completionPercentage = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-mesh flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-white/60 text-lg font-medium">Loading workspace...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-mesh flex">
            <Toaster position="top-right" />

            {/* Sidebar */}
            <aside className={`fixed left-0 top-0 h-full bg-black/40 backdrop-blur-xl border-r border-white/10 transition-all duration-300 z-50 ${sidebarOpen ? 'w-64' : 'w-20'}`}>
                <div className="flex flex-col h-full">
                    {/* Logo */}
                    <div className="p-6 border-b border-white/10">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center flex-shrink-0">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                            </div>
                            {sidebarOpen && (
                                <div>
                                    <h1 className="text-lg font-bold text-gradient-blue">Todo</h1>
                                    <p className="text-xs text-white/50">AI-Powered</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 p-4 space-y-2">
                        <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-blue-500/20 border border-blue-500/30 text-blue-400 font-medium transition-all">
                            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                            </svg>
                            {sidebarOpen && <span>Dashboard</span>}
                        </button>
                        <button
                            onClick={() => router.push('/chat')}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white/60 hover:text-white font-medium transition-all"
                        >
                            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                            </svg>
                            {sidebarOpen && <span>AI Chat</span>}
                        </button>
                    </nav>

                    {/* User Profile */}
                    <div className="p-4 border-t border-white/10">
                        {sidebarOpen ? (
                            <div className="space-y-3">
                                <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white/5">
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-blue-500 flex items-center justify-center flex-shrink-0">
                                        <span className="text-white text-sm font-bold">{user?.name?.charAt(0) || 'U'}</span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
                                        <p className="text-xs text-white/50 truncate">{user?.email}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={handleSignOut}
                                    className="w-full px-4 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-400 font-medium transition-all text-sm"
                                >
                                    Sign Out
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={handleSignOut}
                                className="w-full p-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-400 transition-all"
                            >
                                <svg className="w-5 h-5 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                </svg>
                            </button>
                        )}
                    </div>

                    {/* Toggle Button */}
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="absolute -right-3 top-6 w-6 h-6 rounded-full bg-blue-500 border-2 border-black flex items-center justify-center hover:bg-blue-600 transition-colors"
                    >
                        <svg className={`w-3 h-3 text-white transition-transform ${sidebarOpen ? '' : 'rotate-180'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
                <div className="max-w-7xl mx-auto p-8">
                    {/* Enterprise Header */}
                    <div className="mb-8 pb-6 border-b border-white/10">
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <div className="flex items-center gap-3 mb-2">
                                    <h2 className="text-3xl font-bold text-gradient-blue">Productivity Command Center</h2>
                                    <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-bold tracking-wider">
                                        ENTERPRISE
                                    </span>
                                </div>
                                <p className="text-white/60 text-sm mb-3 flex items-center gap-3">
                                    <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</span>
                                    <span className="text-white/30">•</span>
                                    <span>{new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
                                    <span className="text-white/30">•</span>
                                    <span className="text-emerald-400">
                                        {new Date().getHours() < 12 ? '🌅 Good Morning' : new Date().getHours() < 18 ? '☀️ Good Afternoon' : '🌙 Good Evening'}
                                    </span>
                                </p>
                                <p className="text-white/50 text-sm max-w-2xl leading-relaxed">
                                    Welcome to your executive dashboard, {user?.name?.split(' ')[0]}. Every task completed drives measurable progress toward your strategic objectives and organizational excellence.
                                </p>
                            </div>
                            <div className="text-right space-y-2">
                                <div>
                                    <p className="text-xs text-white/40 mb-1">Workspace ID</p>
                                    <p className="text-sm font-mono text-white/60 bg-white/5 px-3 py-1 rounded-lg border border-white/10">{user?.id.slice(0, 8).toUpperCase()}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-white/40 mb-1">Status</p>
                                    <div className="flex items-center gap-2 justify-end">
                                        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                                        <p className="text-xs text-emerald-400 font-semibold">Active</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Motivational Banner */}
                    <div className="mb-8 glass-modern rounded-2xl p-6 border border-amber-500/20 bg-gradient-to-r from-amber-500/5 to-orange-500/5 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-amber-500/10 to-transparent rounded-full blur-3xl"></div>
                        <div className="relative flex items-start gap-4">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/30 to-orange-500/30 flex items-center justify-center border border-amber-500/30 flex-shrink-0">
                                <svg className="w-6 h-6 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                    <h3 className="text-lg font-bold text-white">💡 Executive Insight</h3>
                                    <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 text-xs font-bold">DAILY</span>
                                </div>
                                <p className="text-white/80 leading-relaxed mb-3 text-sm">
                                    {completionPercentage === 100
                                        ? '"Excellence is not a destination; it is a continuous journey that never ends." - Brian Tracy. You\'ve achieved 100% completion today - a testament to your dedication and commitment to excellence. This exceptional performance sets the standard for organizational success.'
                                        : completionPercentage >= 75
                                            ? '"The only way to do great work is to love what you do." - Steve Jobs. Your ' + completionPercentage + '% completion rate demonstrates exceptional focus and determination. You\'re operating at peak performance levels. Maintain this momentum to achieve breakthrough results.'
                                            : completionPercentage >= 50
                                                ? '"Success is the sum of small efforts repeated day in and day out." - Robert Collier. You\'re making solid progress with ' + completedCount + ' tasks completed. Every step counts toward your ultimate goals. Consistency in execution is the hallmark of high performers.'
                                                : completionPercentage > 0
                                                    ? '"The secret of getting ahead is getting started." - Mark Twain. You\'ve taken the first crucial steps by completing ' + completedCount + ' ' + (completedCount === 1 ? 'task' : 'tasks') + '. Momentum builds with each accomplishment. Continue this positive trajectory to unlock your full potential.'
                                                    : '"A journey of a thousand miles begins with a single step." - Lao Tzu. Your next great achievement starts with completing your first task today. Take that step now. Research shows that initiating action is the most critical factor in achieving goals.'
                                    }
                                </p>
                                <div className="flex items-center gap-4 text-xs text-white/50">
                                    <div className="flex items-center gap-1">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <span>Productivity Intelligence</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                        </svg>
                                        <span>Performance Analytics</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                        </svg>
                                        <span>Strategic Insights</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Enterprise Stats Grid */}
                    <div className="grid grid-cols-4 gap-4 mb-8">
                        <div className="glass-modern rounded-xl p-5 border border-blue-500/20 hover:border-blue-500/40 transition-all group relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl"></div>
                            <div className="relative">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </div>
                                    <span className="text-xs text-blue-400/60 font-bold tracking-wider">TOTAL</span>
                                </div>
                                <p className="text-3xl font-bold text-white mb-1">{tasks.length}</p>
                                <p className="text-xs text-white/50 mb-2">Task Portfolio</p>
                                <div className="flex items-center gap-1 text-xs text-blue-400">
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                    </svg>
                                    <span>All tasks</span>
                                </div>
                            </div>
                        </div>
                        <div className="glass-modern rounded-xl p-5 border border-purple-500/20 hover:border-purple-500/40 transition-all group relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl"></div>
                            <div className="relative">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <span className="text-xs text-purple-400/60 font-bold tracking-wider">ACTIVE</span>
                                </div>
                                <p className="text-3xl font-bold text-white mb-1">{activeCount}</p>
                                <p className="text-xs text-white/50 mb-2">In Progress</p>
                                <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-purple-500 to-purple-400 transition-all duration-500"
                                        style={{ width: `${tasks.length > 0 ? (activeCount / tasks.length) * 100 : 0}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                        <div className="glass-modern rounded-xl p-5 border border-emerald-500/20 hover:border-emerald-500/40 transition-all group relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl"></div>
                            <div className="relative">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <span className="text-xs text-emerald-400/60 font-bold tracking-wider">DONE</span>
                                </div>
                                <p className="text-3xl font-bold text-white mb-1">{completedCount}</p>
                                <p className="text-xs text-white/50 mb-2">Completed</p>
                                <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-500"
                                        style={{ width: `${completionPercentage}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                        <div className="glass-modern rounded-xl p-5 border border-amber-500/20 hover:border-amber-500/40 transition-all group relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl"></div>
                            <div className="relative">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <svg className="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                        </svg>
                                    </div>
                                    <span className="text-xs text-amber-400/60 font-bold tracking-wider">RATE</span>
                                </div>
                                <p className="text-3xl font-bold text-white mb-1">{completionPercentage}%</p>
                                <p className="text-xs text-white/50 mb-2">Success Rate</p>
                                <div className="flex items-center gap-1 text-xs">
                                    {completionPercentage >= 75 ? (
                                        <span className="text-emerald-400 flex items-center gap-1">
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                                            </svg>
                                            Excellent
                                        </span>
                                    ) : completionPercentage >= 50 ? (
                                        <span className="text-blue-400 flex items-center gap-1">
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14" />
                                            </svg>
                                            On Track
                                        </span>
                                    ) : (
                                        <span className="text-amber-400 flex items-center gap-1">
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                            </svg>
                                            Building
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Performance Insights */}
                    {tasks.length > 0 && (
                        <div className="mb-8 glass-modern rounded-xl p-6 border border-white/10">
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                                    <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                    </svg>
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-base font-bold text-white mb-2">📊 Performance Analytics</h3>
                                    <p className="text-sm text-white/70 leading-relaxed">
                                        {completionPercentage === 100
                                            ? 'Outstanding performance! You have achieved a perfect 100% task completion rate, demonstrating exceptional organizational skills and unwavering commitment to excellence. This level of achievement places you among the top performers in productivity management. Continue setting ambitious goals to maintain this exceptional standard.'
                                            : completionPercentage >= 75
                                                ? `Excellent work! With a ${completionPercentage}% completion rate, you are performing in the top tier of productivity. Your consistent execution and focus on results are driving measurable success. To optimize further, consider implementing time-blocking techniques for your remaining ${activeCount} active ${activeCount === 1 ? 'task' : 'tasks'}.`
                                                : completionPercentage >= 50
                                                    ? `Strong progress! You have completed ${completedCount} out of ${tasks.length} tasks, achieving a ${completionPercentage}% success rate. To accelerate your productivity, try breaking larger tasks into smaller, actionable sub-tasks. This approach builds momentum and creates a clear path to completion for your ${activeCount} remaining ${activeCount === 1 ? 'task' : 'tasks'}.`
                                                    : completionPercentage > 0
                                                        ? `Good start! You have successfully completed ${completedCount} ${completedCount === 1 ? 'task' : 'tasks'}. Building consistent habits is key to long-term success. Consider dedicating focused 25-minute work sessions (Pomodoro Technique) to tackle your ${activeCount} active ${activeCount === 1 ? 'task' : 'tasks'}. Small, consistent efforts compound into significant achievements.`
                                                        : `Ready to begin! You have ${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'} in your portfolio. Research shows that starting with your highest-priority or most challenging task (known as "eating the frog") can significantly boost daily productivity. Select one task now and commit to completing it within the next hour. Breaking the initial barrier often creates momentum for the entire day.`
                                        }
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setFilter('all')}
                                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${filter === 'all'
                                    ? 'bg-white/10 text-white'
                                    : 'text-white/60 hover:text-white'
                                    }`}
                            >
                                All
                            </button>
                            <button
                                onClick={() => setFilter('active')}
                                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${filter === 'active'
                                    ? 'bg-purple-500/20 text-purple-400'
                                    : 'text-white/60 hover:text-white'
                                    }`}
                            >
                                Active
                            </button>
                            <button
                                onClick={() => setFilter('completed')}
                                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${filter === 'completed'
                                    ? 'bg-emerald-500/20 text-emerald-400'
                                    : 'text-white/60 hover:text-white'
                                    }`}
                            >
                                Done
                            </button>
                        </div>
                        <button
                            onClick={() => setShowAddTask(!showAddTask)}
                            className="btn-gradient px-4 py-2 text-sm flex items-center gap-2"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Add Task
                        </button>
                    </div>

                    {/* Add Task Form */}
                    {showAddTask && (
                        <div className="glass-modern rounded-xl p-4 mb-4 border border-white/10">
                            <form onSubmit={handleCreateTask} className="space-y-3">
                                <input
                                    type="text"
                                    value={newTaskTitle}
                                    onChange={(e) => setNewTaskTitle(e.target.value)}
                                    className="input-modern text-sm"
                                    placeholder="Task title..."
                                    required
                                    autoFocus
                                />
                                <textarea
                                    value={newTaskDescription}
                                    onChange={(e) => setNewTaskDescription(e.target.value)}
                                    className="input-modern resize-none text-sm"
                                    rows={2}
                                    placeholder="Description (optional)..."
                                />
                                <div className="flex gap-2">
                                    <button type="submit" className="btn-gradient flex-1 text-sm py-2">Create</button>
                                    <button type="button" onClick={() => setShowAddTask(false)} className="btn-secondary flex-1 text-sm py-2">Cancel</button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* Tasks List */}
                    <div className="space-y-2">
                        {filteredTasks.length === 0 ? (
                            <div className="glass-modern rounded-xl p-8 text-center border border-white/10">
                                <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-white/5 flex items-center justify-center">
                                    <svg className="w-8 h-8 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                </div>
                                <p className="text-white/60 text-sm">No tasks found</p>
                            </div>
                        ) : (
                            filteredTasks.map((task) => (
                                <div key={task.id} className="card-modern group">
                                    {editingTask?.id === task.id ? (
                                        <form onSubmit={handleUpdateTask} className="space-y-3">
                                            <input
                                                type="text"
                                                value={editingTask.title}
                                                onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
                                                className="input-modern text-sm"
                                                required
                                            />
                                            <textarea
                                                value={editingTask.description || ''}
                                                onChange={(e) => setEditingTask({ ...editingTask, description: e.target.value })}
                                                className="input-modern resize-none text-sm"
                                                rows={2}
                                            />
                                            <div className="flex gap-2">
                                                <button type="submit" className="btn-gradient flex-1 text-sm py-2">Save</button>
                                                <button type="button" onClick={() => setEditingTask(null)} className="btn-secondary flex-1 text-sm py-2">Cancel</button>
                                            </div>
                                        </form>
                                    ) : (
                                        <div className="flex items-start gap-3">
                                            <button
                                                onClick={() => handleToggleComplete(task)}
                                                className={`mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all flex-shrink-0 ${task.completed
                                                    ? 'bg-emerald-500 border-emerald-500'
                                                    : 'border-white/30 hover:border-white/50'
                                                    }`}
                                            >
                                                {task.completed && (
                                                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                    </svg>
                                                )}
                                            </button>
                                            <div className="flex-1 min-w-0">
                                                <h3 className={`font-semibold mb-0.5 ${task.completed ? 'text-white/40 line-through' : 'text-white'}`}>
                                                    {task.title}
                                                </h3>
                                                {task.description && (
                                                    <p className={`text-sm ${task.completed ? 'text-white/30' : 'text-white/60'}`}>
                                                        {task.description}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => setEditingTask(task)}
                                                    className="p-1.5 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 transition-all"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                    </svg>
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteTask(task.id)}
                                                    className="p-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 transition-all"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
