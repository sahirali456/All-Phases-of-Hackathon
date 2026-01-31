'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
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
        } finally {
            setLoading(false);
        }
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
        } catch (error) {
            console.error('Failed to create task:', error);
        }
    };

    const handleToggleComplete = async (task: Task) => {
        if (!user) return;

        try {
            const updated = await toggleTaskCompletion(user.id, task.id);
            setTasks(tasks.map((t) => (t.id === task.id ? updated : t)));
        } catch (error) {
            console.error('Failed to toggle task:', error);
        }
    };

    const handleDeleteTask = async (taskId: number) => {
        if (!user) return;

        try {
            await deleteTask(user.id, taskId);
            setTasks(tasks.filter((t) => t.id !== taskId));
        } catch (error) {
            console.error('Failed to delete task:', error);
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
        } catch (error) {
            console.error('Failed to update task:', error);
        }
    };

    const handleSignOut = () => {
        signOut();
        router.push('/');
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
            <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
                <div className="text-center">
                    <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-400">Loading your tasks...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0A0A0A]">
            {/* Grid background */}
            <div className="fixed inset-0 bg-[linear-gradient(to_right,#1a1a1a_1px,transparent_1px),linear-gradient(to_bottom,#1a1a1a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)] opacity-50"></div>

            {/* Header */}
            <header className="relative border-b border-gray-800/50 bg-[#0A0A0A]/80 backdrop-blur-xl sticky top-0 z-50">
                <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="relative group">
                            <div className="absolute inset-0 bg-gradient-to-br from-violet-500 to-blue-500 rounded-lg blur-md opacity-50 group-hover:opacity-75 transition-opacity"></div>
                            <div className="relative w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center">
                                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                            </div>
                        </div>
                        <div>
                            <h1 className="text-lg font-semibold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">Todo</h1>
                            <p className="text-xs text-gray-500">{user?.name || user?.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleSignOut}
                        className="px-4 py-2 text-sm text-gray-400 hover:text-white border border-gray-800 hover:border-gray-700 rounded-lg transition-all hover:bg-gray-900/50"
                    >
                        Sign Out
                    </button>
                </div>
            </header>

            <main className="relative max-w-5xl mx-auto px-6 py-8">
                {/* Stats with progress */}
                <div className="grid grid-cols-3 gap-4 mb-8">
                    <div className="relative group">
                        <div className="absolute inset-0 bg-gradient-to-br from-violet-600/10 to-blue-600/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <div className="relative bg-[#111111] border border-gray-800 hover:border-gray-700 rounded-xl p-5 transition-all">
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-gray-500 text-sm font-medium">Total Tasks</p>
                                <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center">
                                    <svg className="w-4 h-4 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                    </svg>
                                </div>
                            </div>
                            <p className="text-3xl font-bold text-white">{tasks.length}</p>
                        </div>
                    </div>

                    <div className="relative group">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-cyan-600/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <div className="relative bg-[#111111] border border-gray-800 hover:border-gray-700 rounded-xl p-5 transition-all">
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-gray-500 text-sm font-medium">Active</p>
                                <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                                    <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                            </div>
                            <p className="text-3xl font-bold text-white">{activeCount}</p>
                        </div>
                    </div>

                    <div className="relative group">
                        <div className="absolute inset-0 bg-gradient-to-br from-green-600/10 to-emerald-600/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <div className="relative bg-[#111111] border border-gray-800 hover:border-gray-700 rounded-xl p-5 transition-all">
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-gray-500 text-sm font-medium">Completed</p>
                                <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                                    <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                            </div>
                            <div className="flex items-baseline gap-2">
                                <p className="text-3xl font-bold text-white">{completedCount}</p>
                                <p className="text-sm text-gray-500">({completionPercentage}%)</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Add Task Button */}
                {!showAddTask && (
                    <button
                        onClick={() => setShowAddTask(true)}
                        className="w-full mb-6 group relative overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-blue-600 opacity-0 group-hover:opacity-10 transition-opacity rounded-xl"></div>
                        <div className="relative bg-[#111111] border-2 border-dashed border-gray-800 hover:border-violet-500/50 rounded-xl p-6 transition-all">
                            <div className="flex items-center justify-center gap-2 text-gray-400 group-hover:text-violet-400 transition-colors">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                <span className="font-medium">Add New Task</span>
                            </div>
                        </div>
                    </button>
                )}

                {/* Add Task Form */}
                {showAddTask && (
                    <div className="bg-[#111111] border border-gray-800 rounded-xl p-6 mb-6 animate-scale-in">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-semibold text-white">Create Task</h2>
                            <button
                                onClick={() => setShowAddTask(false)}
                                className="text-gray-400 hover:text-white transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <form onSubmit={handleCreateTask} className="space-y-4">
                            <input
                                type="text"
                                value={newTaskTitle}
                                onChange={(e) => setNewTaskTitle(e.target.value)}
                                placeholder="Task title..."
                                required
                                autoFocus
                                className="w-full px-4 py-3 bg-[#0A0A0A] border border-gray-800 rounded-lg text-white placeholder-gray-500 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 transition-all outline-none"
                            />
                            <textarea
                                value={newTaskDescription}
                                onChange={(e) => setNewTaskDescription(e.target.value)}
                                placeholder="Description (optional)"
                                rows={3}
                                className="w-full px-4 py-3 bg-[#0A0A0A] border border-gray-800 rounded-lg text-white placeholder-gray-500 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 transition-all outline-none resize-none"
                            />
                            <div className="flex gap-3">
                                <button
                                    type="submit"
                                    className="flex-1 px-6 py-2.5 bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white rounded-lg font-medium transition-all shadow-lg shadow-violet-500/25"
                                >
                                    Create Task
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowAddTask(false)}
                                    className="px-6 py-2.5 bg-gray-800 hover:bg-gray-700 text-white rounded-lg font-medium transition-all"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Filter */}
                <div className="flex gap-2 mb-6">
                    {(['all', 'active', 'completed'] as const).map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === f
                                    ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-lg shadow-violet-500/25'
                                    : 'bg-[#111111] text-gray-400 hover:text-white border border-gray-800 hover:border-gray-700'
                                }`}
                        >
                            {f.charAt(0).toUpperCase() + f.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Tasks */}
                <div className="space-y-3">
                    {filteredTasks.length === 0 ? (
                        <div className="bg-[#111111] border border-gray-800 rounded-xl p-16 text-center">
                            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-violet-500/10 to-blue-500/10 flex items-center justify-center mx-auto mb-4">
                                <svg className="w-10 h-10 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                            </div>
                            <p className="text-gray-400 text-lg font-medium mb-2">No tasks found</p>
                            <p className="text-gray-600 text-sm">Create your first task to get started</p>
                        </div>
                    ) : (
                        filteredTasks.map((task, index) => (
                            <div
                                key={task.id}
                                className="bg-[#111111] border border-gray-800 hover:border-gray-700 rounded-xl p-5 transition-all group animate-slide-up"
                                style={{ animationDelay: `${index * 0.05}s` }}
                            >
                                {editingTask?.id === task.id ? (
                                    <form onSubmit={handleUpdateTask} className="space-y-3">
                                        <input
                                            type="text"
                                            value={editingTask.title}
                                            onChange={(e) =>
                                                setEditingTask({ ...editingTask, title: e.target.value })
                                            }
                                            className="w-full px-3 py-2 bg-[#0A0A0A] border border-gray-800 rounded-lg text-white outline-none focus:border-violet-500"
                                        />
                                        <textarea
                                            value={editingTask.description}
                                            onChange={(e) =>
                                                setEditingTask({ ...editingTask, description: e.target.value })
                                            }
                                            rows={2}
                                            className="w-full px-3 py-2 bg-[#0A0A0A] border border-gray-800 rounded-lg text-white outline-none focus:border-violet-500 resize-none"
                                        />
                                        <div className="flex gap-2">
                                            <button
                                                type="submit"
                                                className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg text-sm font-medium transition-all"
                                            >
                                                Save
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setEditingTask(null)}
                                                className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg text-sm font-medium transition-all"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                ) : (
                                    <div className="flex items-start gap-4">
                                        <div className="relative flex items-center justify-center mt-0.5">
                                            <input
                                                type="checkbox"
                                                checked={task.completed}
                                                onChange={() => handleToggleComplete(task)}
                                                className="w-5 h-5 rounded border-gray-700 bg-[#0A0A0A] text-violet-600 focus:ring-violet-500 focus:ring-offset-0 cursor-pointer transition-all"
                                            />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3
                                                className={`font-medium mb-1 transition-all ${task.completed
                                                        ? 'line-through text-gray-500'
                                                        : 'text-white'
                                                    }`}
                                            >
                                                {task.title}
                                            </h3>
                                            {task.description && (
                                                <p className="text-sm text-gray-500 mb-2 leading-relaxed">
                                                    {task.description}
                                                </p>
                                            )}
                                            <div className="flex items-center gap-3">
                                                <p className="text-xs text-gray-600 flex items-center gap-1">
                                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                    </svg>
                                                    {new Date(task.created_at).toLocaleDateString('en-US', {
                                                        month: 'short',
                                                        day: 'numeric',
                                                        year: 'numeric'
                                                    })}
                                                </p>
                                                {task.completed && (
                                                    <span className="px-2 py-0.5 bg-green-500/10 text-green-400 text-xs font-medium rounded-full border border-green-500/20">
                                                        Completed
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => setEditingTask(task)}
                                                className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-all"
                                                title="Edit task"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                </svg>
                                            </button>
                                            <button
                                                onClick={() => handleDeleteTask(task.id)}
                                                className="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-800 rounded-lg transition-all"
                                                title="Delete task"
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
            </main>
        </div>
    );
}
