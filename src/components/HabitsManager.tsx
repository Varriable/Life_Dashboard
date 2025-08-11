import React, { useState } from 'react';
import { Habit } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { v4 as uuidv4 } from 'uuid';
import { format, isToday, isYesterday, differenceInDays } from 'date-fns';
import { Plus, Trash2, Edit, Target, Flame, Calendar } from 'lucide-react';

const HabitsManager: React.FC = () => {
  const [habits, setHabits] = useLocalStorage<Habit[]>('habits', []);
  const [showForm, setShowForm] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    frequency: 'daily' as const,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newHabit: Habit = {
      id: editingHabit?.id || uuidv4(),
      title: formData.title,
      description: formData.description,
      frequency: formData.frequency,
      streak: editingHabit?.streak || 0,
      lastCompleted: editingHabit?.lastCompleted,
      createdAt: editingHabit?.createdAt || new Date(),
    };

    if (editingHabit) {
      setHabits(habits.map(habit => habit.id === editingHabit.id ? newHabit : habit));
      setEditingHabit(null);
    } else {
      setHabits([...habits, newHabit]);
    }

    setFormData({
      title: '',
      description: '',
      frequency: 'daily',
    });
    setShowForm(false);
  };

  const completeHabit = (habitId: string) => {
    const now = new Date();
    setHabits(habits.map(habit => {
      if (habit.id !== habitId) return habit;

      let newStreak = habit.streak;
      let shouldIncrementStreak = false;

      if (!habit.lastCompleted) {
        // First time completing
        shouldIncrementStreak = true;
      } else {
        const daysSinceLastCompletion = differenceInDays(now, habit.lastCompleted);
        
        switch (habit.frequency) {
          case 'daily':
            shouldIncrementStreak = daysSinceLastCompletion <= 1;
            break;
          case 'weekly':
            shouldIncrementStreak = daysSinceLastCompletion <= 7;
            break;
          case 'monthly':
            shouldIncrementStreak = daysSinceLastCompletion <= 30;
            break;
        }
      }

      return {
        ...habit,
        streak: shouldIncrementStreak ? habit.streak + 1 : 1,
        lastCompleted: now,
      };
    }));
  };

  const deleteHabit = (habitId: string) => {
    setHabits(habits.filter(habit => habit.id !== habitId));
  };

  const editHabit = (habit: Habit) => {
    setEditingHabit(habit);
    setFormData({
      title: habit.title,
      description: habit.description || '',
      frequency: habit.frequency,
    });
    setShowForm(true);
  };

  const getFrequencyColor = (frequency: string) => {
    switch (frequency) {
      case 'daily': return 'text-blue-600';
      case 'weekly': return 'text-purple-600';
      case 'monthly': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  const getFrequencyIcon = (frequency: string) => {
    switch (frequency) {
      case 'daily': return '📅';
      case 'weekly': return '📆';
      case 'monthly': return '🗓️';
      default: return '📅';
    }
  };

  const isCompletedToday = (habit: Habit) => {
    return habit.lastCompleted && isToday(habit.lastCompleted);
  };

  const isCompletedYesterday = (habit: Habit) => {
    return habit.lastCompleted && isYesterday(habit.lastCompleted);
  };

  const getCompletionStatus = (habit: Habit) => {
    if (isCompletedToday(habit)) return 'completed-today';
    if (isCompletedYesterday(habit)) return 'completed-yesterday';
    return 'not-completed';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed-today': return 'bg-green-50 border-green-200 text-green-800';
      case 'completed-yesterday': return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'not-completed': return 'bg-gray-50 border-gray-200 text-gray-600';
      default: return 'bg-gray-50 border-gray-200 text-gray-600';
    }
  };

  const dailyHabits = habits.filter(habit => habit.frequency === 'daily');
  const weeklyHabits = habits.filter(habit => habit.frequency === 'weekly');
  const monthlyHabits = habits.filter(habit => habit.frequency === 'monthly');

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Habits</h2>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} />
          Add Habit
        </button>
      </div>

      {showForm && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">
            {editingHabit ? 'Edit Habit' : 'Add New Habit'}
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
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Frequency
              </label>
              <select
                value={formData.frequency}
                onChange={(e) => setFormData({ ...formData, frequency: e.target.value as any })}
                className="input-field"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button type="submit" className="btn-primary">
                {editingHabit ? 'Update Habit' : 'Add Habit'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingHabit(null);
                  setFormData({
                    title: '',
                    description: '',
                    frequency: 'daily',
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
        {/* Daily Habits */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4 text-blue-600">Daily Habits</h3>
          <div className="space-y-3">
            {dailyHabits.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No daily habits yet</p>
            ) : (
              dailyHabits.map(habit => {
                const status = getCompletionStatus(habit);
                return (
                  <div
                    key={habit.id}
                    className={`p-4 border rounded-lg ${getStatusColor(status)}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => completeHabit(habit.id)}
                          className={`p-2 rounded-full ${
                            isCompletedToday(habit)
                              ? 'bg-green-100 text-green-600'
                              : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                          }`}
                        >
                          <Target size={20} />
                        </button>
                        <div>
                          <h4 className="font-medium">{habit.title}</h4>
                          {habit.description && (
                            <p className="text-sm mt-1 opacity-75">{habit.description}</p>
                          )}
                          <div className="flex items-center gap-4 mt-2 text-sm">
                            <span className={getFrequencyColor(habit.frequency)}>
                              {getFrequencyIcon(habit.frequency)} {habit.frequency}
                            </span>
                            <div className="flex items-center gap-1">
                              <Flame className="text-orange-500" size={14} />
                              <span>{habit.streak} day streak</span>
                            </div>
                            {habit.lastCompleted && (
                              <div className="flex items-center gap-1">
                                <Calendar size={12} />
                                <span>Last: {format(habit.lastCompleted, 'MMM dd')}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => editHabit(habit)}
                          className="p-1 text-gray-400 hover:text-gray-600"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => deleteHabit(habit.id)}
                          className="p-1 text-gray-400 hover:text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Weekly Habits */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4 text-purple-600">Weekly Habits</h3>
          <div className="space-y-3">
            {weeklyHabits.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No weekly habits yet</p>
            ) : (
              weeklyHabits.map(habit => {
                const status = getCompletionStatus(habit);
                return (
                  <div
                    key={habit.id}
                    className={`p-4 border rounded-lg ${getStatusColor(status)}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => completeHabit(habit.id)}
                          className={`p-2 rounded-full ${
                            isCompletedToday(habit)
                              ? 'bg-green-100 text-green-600'
                              : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                          }`}
                        >
                          <Target size={20} />
                        </button>
                        <div>
                          <h4 className="font-medium">{habit.title}</h4>
                          {habit.description && (
                            <p className="text-sm mt-1 opacity-75">{habit.description}</p>
                          )}
                          <div className="flex items-center gap-4 mt-2 text-sm">
                            <span className={getFrequencyColor(habit.frequency)}>
                              {getFrequencyIcon(habit.frequency)} {habit.frequency}
                            </span>
                            <div className="flex items-center gap-1">
                              <Flame className="text-orange-500" size={14} />
                              <span>{habit.streak} week streak</span>
                            </div>
                            {habit.lastCompleted && (
                              <div className="flex items-center gap-1">
                                <Calendar size={12} />
                                <span>Last: {format(habit.lastCompleted, 'MMM dd')}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => editHabit(habit)}
                          className="p-1 text-gray-400 hover:text-gray-600"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => deleteHabit(habit.id)}
                          className="p-1 text-gray-400 hover:text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Monthly Habits */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4 text-green-600">Monthly Habits</h3>
          <div className="space-y-3">
            {monthlyHabits.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No monthly habits yet</p>
            ) : (
              monthlyHabits.map(habit => {
                const status = getCompletionStatus(habit);
                return (
                  <div
                    key={habit.id}
                    className={`p-4 border rounded-lg ${getStatusColor(status)}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => completeHabit(habit.id)}
                          className={`p-2 rounded-full ${
                            isCompletedToday(habit)
                              ? 'bg-green-100 text-green-600'
                              : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                          }`}
                        >
                          <Target size={20} />
                        </button>
                        <div>
                          <h4 className="font-medium">{habit.title}</h4>
                          {habit.description && (
                            <p className="text-sm mt-1 opacity-75">{habit.description}</p>
                          )}
                          <div className="flex items-center gap-4 mt-2 text-sm">
                            <span className={getFrequencyColor(habit.frequency)}>
                              {getFrequencyIcon(habit.frequency)} {habit.frequency}
                            </span>
                            <div className="flex items-center gap-1">
                              <Flame className="text-orange-500" size={14} />
                              <span>{habit.streak} month streak</span>
                            </div>
                            {habit.lastCompleted && (
                              <div className="flex items-center gap-1">
                                <Calendar size={12} />
                                <span>Last: {format(habit.lastCompleted, 'MMM dd')}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => editHabit(habit)}
                          className="p-1 text-gray-400 hover:text-gray-600"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => deleteHabit(habit.id)}
                          className="p-1 text-gray-400 hover:text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HabitsManager; 