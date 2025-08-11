import React, { useState } from 'react';
import { Goal } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';
import { Plus, Trash2, Edit, Target, Calendar, TrendingUp } from 'lucide-react';

const GoalsManager: React.FC = () => {
  const [goals, setGoals] = useLocalStorage<Goal[]>('goals', []);
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    targetDate: '',
    progress: 0,
    category: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newGoal: Goal = {
      id: editingGoal?.id || uuidv4(),
      title: formData.title,
      description: formData.description,
      targetDate: formData.targetDate ? new Date(formData.targetDate) : undefined,
      progress: formData.progress,
      category: formData.category,
      createdAt: editingGoal?.createdAt || new Date(),
      updatedAt: new Date(),
    };

    if (editingGoal) {
      setGoals(goals.map(goal => goal.id === editingGoal.id ? newGoal : goal));
      setEditingGoal(null);
    } else {
      setGoals([...goals, newGoal]);
    }

    setFormData({
      title: '',
      description: '',
      targetDate: '',
      progress: 0,
      category: '',
    });
    setShowForm(false);
  };

  const updateProgress = (goalId: string, newProgress: number) => {
    setGoals(goals.map(goal =>
      goal.id === goalId ? { ...goal, progress: Math.max(0, Math.min(100, newProgress)), updatedAt: new Date() } : goal
    ));
  };

  const deleteGoal = (goalId: string) => {
    setGoals(goals.filter(goal => goal.id !== goalId));
  };

  const editGoal = (goal: Goal) => {
    setEditingGoal(goal);
    setFormData({
      title: goal.title,
      description: goal.description || '',
      targetDate: goal.targetDate ? format(goal.targetDate, 'yyyy-MM-dd') : '',
      progress: goal.progress,
      category: goal.category,
    });
    setShowForm(true);
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'bg-green-500';
    if (progress >= 60) return 'bg-blue-500';
    if (progress >= 40) return 'bg-yellow-500';
    if (progress >= 20) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getProgressTextColor = (progress: number) => {
    if (progress >= 80) return 'text-green-600';
    if (progress >= 60) return 'text-blue-600';
    if (progress >= 40) return 'text-yellow-600';
    if (progress >= 20) return 'text-orange-600';
    return 'text-red-600';
  };

  const getCategoryColor = (category: string) => {
    const colors = [
      'bg-blue-100 text-blue-800',
      'bg-green-100 text-green-800',
      'bg-purple-100 text-purple-800',
      'bg-orange-100 text-orange-800',
      'bg-pink-100 text-pink-800',
      'bg-indigo-100 text-indigo-800',
    ];
    const index = category.length % colors.length;
    return colors[index];
  };

  const getAllCategories = () => {
    const categories = new Set<string>();
    goals.forEach(goal => {
      if (goal.category) categories.add(goal.category);
    });
    return Array.from(categories);
  };

  const allCategories = getAllCategories();

  const sortedGoals = [...goals].sort((a, b) => {
    // Sort by completion status first, then by target date
    if (a.progress === 100 && b.progress !== 100) return 1;
    if (a.progress !== 100 && b.progress === 100) return -1;
    
    if (a.targetDate && b.targetDate) {
      return new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime();
    }
    if (a.targetDate) return -1;
    if (b.targetDate) return 1;
    
    return 0;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Goals</h2>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} />
          Add Goal
        </button>
      </div>

      {showForm && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">
            {editingGoal ? 'Edit Goal' : 'Add New Goal'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="input-field"
                rows={3}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Target Date
                </label>
                <input
                  type="date"
                  value={formData.targetDate}
                  onChange={(e) => setFormData({ ...formData, targetDate: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="input-field"
                  placeholder="e.g., Career, Health, Personal"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Progress: {formData.progress}%
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={formData.progress}
                onChange={(e) => setFormData({ ...formData, progress: parseInt(e.target.value) })}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="btn-primary">
                {editingGoal ? 'Update Goal' : 'Add Goal'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingGoal(null);
                  setFormData({
                    title: '',
                    description: '',
                    targetDate: '',
                    progress: 0,
                    category: '',
                  });
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-6">
        {/* Active Goals */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4 text-blue-600">Active Goals</h3>
          <div className="space-y-4">
            {sortedGoals.filter(goal => goal.progress < 100).length === 0 ? (
              <p className="text-gray-500 text-center py-4">No active goals</p>
            ) : (
              sortedGoals.filter(goal => goal.progress < 100).map(goal => (
                <div
                  key={goal.id}
                  className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-medium text-gray-900">{goal.title}</h4>
                        {goal.category && (
                          <span className={`px-2 py-1 rounded-full text-xs ${getCategoryColor(goal.category)}`}>
                            {goal.category}
                          </span>
                        )}
                      </div>
                      {goal.description && (
                        <p className="text-sm text-gray-600 mb-3">{goal.description}</p>
                      )}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-700">Progress</span>
                          <span className={`text-sm font-semibold ${getProgressTextColor(goal.progress)}`}>
                            {goal.progress}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(goal.progress)}`}
                            style={{ width: `${goal.progress}%` }}
                          />
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          {goal.targetDate && (
                            <div className="flex items-center gap-1">
                              <Calendar size={14} />
                              <span>Target: {format(goal.targetDate, 'MMM dd, yyyy')}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-1">
                            <TrendingUp size={14} />
                            <span>Updated: {format(goal.updatedAt, 'MMM dd, yyyy')}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1 ml-4">
                      <button
                        onClick={() => editGoal(goal)}
                        className="p-1 text-gray-400 hover:text-gray-600"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => deleteGoal(goal.id)}
                        className="p-1 text-gray-400 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => updateProgress(goal.id, goal.progress - 10)}
                      className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded"
                    >
                      -10%
                    </button>
                    <button
                      onClick={() => updateProgress(goal.id, goal.progress + 10)}
                      className="px-3 py-1 text-sm bg-blue-100 hover:bg-blue-200 rounded"
                    >
                      +10%
                    </button>
                    <button
                      onClick={() => updateProgress(goal.id, 100)}
                      className="px-3 py-1 text-sm bg-green-100 hover:bg-green-200 rounded"
                    >
                      Complete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Completed Goals */}
        {sortedGoals.filter(goal => goal.progress === 100).length > 0 && (
          <div className="card">
            <h3 className="text-lg font-semibold mb-4 text-green-600">Completed Goals</h3>
            <div className="space-y-4">
              {sortedGoals.filter(goal => goal.progress === 100).map(goal => (
                <div
                  key={goal.id}
                  className="p-4 border border-green-200 rounded-lg bg-green-50"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-medium text-gray-900 line-through">{goal.title}</h4>
                        {goal.category && (
                          <span className={`px-2 py-1 rounded-full text-xs ${getCategoryColor(goal.category)}`}>
                            {goal.category}
                          </span>
                        )}
                        <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                          Completed
                        </span>
                      </div>
                      {goal.description && (
                        <p className="text-sm text-gray-600 mb-3 line-through">{goal.description}</p>
                      )}
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        {goal.targetDate && (
                          <div className="flex items-center gap-1">
                            <Calendar size={14} />
                            <span>Target: {format(goal.targetDate, 'MMM dd, yyyy')}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          <TrendingUp size={14} />
                          <span>Completed: {format(goal.updatedAt, 'MMM dd, yyyy')}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1 ml-4">
                      <button
                        onClick={() => editGoal(goal)}
                        className="p-1 text-gray-400 hover:text-gray-600"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => deleteGoal(goal.id)}
                        className="p-1 text-gray-400 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GoalsManager; 