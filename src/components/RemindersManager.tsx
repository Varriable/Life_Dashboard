import React, { useState, useEffect } from 'react';
import { Reminder } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { v4 as uuidv4 } from 'uuid';
import { format, isAfter, isBefore, addDays, addWeeks, addMonths, addYears } from 'date-fns';
import { Plus, Trash2, Edit, Bell, CheckCircle, Clock, Calendar, Circle } from 'lucide-react';

const RemindersManager: React.FC = () => {
  const [reminders, setReminders] = useLocalStorage<Reminder[]>('reminders', []);
  const [showForm, setShowForm] = useState(false);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [formData, setFormData] = useState<{
    title: string;
    description: string;
    dateTime: string;
    recurring: Reminder['recurring'] | '';
  }>({
    title: '',
    description: '',
    dateTime: '',
    recurring: '',
  });

  // Check for overdue reminders and create recurring ones
  useEffect(() => {
    const now = new Date();
    const updatedReminders = reminders.map(reminder => {
      if (reminder.completed) return reminder;
      
      if (isBefore(reminder.dateTime, now) && reminder.recurring) {
        // Create next recurring reminder
        let nextDateTime: Date;
        switch (reminder.recurring) {
          case 'daily':
            nextDateTime = addDays(reminder.dateTime, 1);
            break;
          case 'weekly':
            nextDateTime = addWeeks(reminder.dateTime, 1);
            break;
          case 'monthly':
            nextDateTime = addMonths(reminder.dateTime, 1);
            break;
          case 'yearly':
            nextDateTime = addYears(reminder.dateTime, 1);
            break;
          default:
            return reminder;
        }
        
        return {
          ...reminder,
          dateTime: nextDateTime,
          updatedAt: new Date(),
        };
      }
      
      return reminder;
    });
    
    if (JSON.stringify(updatedReminders) !== JSON.stringify(reminders)) {
      setReminders(updatedReminders);
    }
  }, [reminders, setReminders]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newReminder: Reminder = {
      id: editingReminder?.id || uuidv4(),
      title: formData.title,
      description: formData.description,
      dateTime: new Date(formData.dateTime),
      completed: editingReminder?.completed || false,
      recurring: formData.recurring || undefined,
      createdAt: editingReminder?.createdAt || new Date(),
    };

    if (editingReminder) {
      setReminders(reminders.map(reminder => reminder.id === editingReminder.id ? newReminder : reminder));
      setEditingReminder(null);
    } else {
      setReminders([...reminders, newReminder]);
    }

    setFormData({
      title: '',
      description: '',
      dateTime: '',
      recurring: '',
    });
    setShowForm(false);
  };

  const toggleReminder = (reminderId: string) => {
    setReminders(reminders.map(reminder =>
      reminder.id === reminderId ? { ...reminder, completed: !reminder.completed } : reminder
    ));
  };

  const deleteReminder = (reminderId: string) => {
    setReminders(reminders.filter(reminder => reminder.id !== reminderId));
  };

  const editReminder = (reminder: Reminder) => {
    setEditingReminder(reminder);
    setFormData({
      title: reminder.title,
      description: reminder.description || '',
      dateTime: format(reminder.dateTime, "yyyy-MM-dd'T'HH:mm"),
      recurring: reminder.recurring || '',
    });
    setShowForm(true);
  };

  const getReminderStatus = (reminder: Reminder) => {
    const now = new Date();
    if (reminder.completed) return 'completed';
    if (isBefore(reminder.dateTime, now)) return 'overdue';
    if (isAfter(reminder.dateTime, addDays(now, 1))) return 'upcoming';
    return 'today';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-50 border-green-200';
      case 'overdue': return 'text-red-600 bg-red-50 border-red-200';
      case 'today': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'upcoming': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle size={16} />;
      case 'overdue': return <Bell size={16} />;
      case 'today': return <Clock size={16} />;
      case 'upcoming': return <Calendar size={16} />;
      default: return <Bell size={16} />;
    }
  };

  const sortedReminders = [...reminders].sort((a, b) => {
    if (a.completed && !b.completed) return 1;
    if (!a.completed && b.completed) return -1;
    return new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime();
  });

  const upcomingReminders = sortedReminders.filter(r => !r.completed && isAfter(r.dateTime, new Date()));
  const overdueReminders = sortedReminders.filter(r => !r.completed && isBefore(r.dateTime, new Date()));
  const completedReminders = sortedReminders.filter(r => r.completed);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Reminders</h2>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} />
          Add Reminder
        </button>
      </div>

      {showForm && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">
            {editingReminder ? 'Edit Reminder' : 'Add New Reminder'}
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
                  Date & Time
                </label>
                <input
                  type="datetime-local"
                  value={formData.dateTime}
                  onChange={(e) => setFormData({ ...formData, dateTime: e.target.value })}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Recurring
                </label>
                <select
                  value={formData.recurring}
                  onChange={(e) => setFormData({ ...formData, recurring: e.target.value as Reminder['recurring'] | '' })}
                  className="input-field"
                >
                  <option value="">No Recurring</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <button type="submit" className="btn-primary">
                {editingReminder ? 'Update Reminder' : 'Add Reminder'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingReminder(null);
                  setFormData({
                    title: '',
                    description: '',
                    dateTime: '',
                    recurring: '',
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
        {/* Overdue Reminders */}
        {overdueReminders.length > 0 && (
          <div className="card">
            <h3 className="text-lg font-semibold mb-4 text-red-600">Overdue</h3>
            <div className="space-y-3">
              {overdueReminders.map(reminder => {
                const status = getReminderStatus(reminder);
                return (
                  <div
                    key={reminder.id}
                    className={`p-4 border rounded-lg ${getStatusColor(status)}`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => toggleReminder(reminder.id)}
                        className="mt-1"
                      >
                        {reminder.completed ? (
                          <CheckCircle className="text-green-600" size={20} />
                        ) : (
                          <Circle className="text-gray-400" size={20} />
                        )}
                      </button>
                      <div className="flex-1">
                        <h4 className={`font-medium ${reminder.completed ? 'line-through' : ''}`}>
                          {reminder.title}
                        </h4>
                        {reminder.description && (
                          <p className={`text-sm mt-1 ${reminder.completed ? 'line-through' : ''}`}>
                            {reminder.description}
                          </p>
                        )}
                        <div className="flex items-center gap-4 mt-2 text-sm">
                          <div className="flex items-center gap-1">
                            {getStatusIcon(status)}
                            {format(reminder.dateTime, 'MMM dd, yyyy HH:mm')}
                          </div>
                          {reminder.recurring && (
                            <span className="text-xs bg-white px-2 py-1 rounded">
                              {reminder.recurring}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => editReminder(reminder)}
                          className="p-1 text-gray-400 hover:text-gray-600"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => deleteReminder(reminder.id)}
                          className="p-1 text-gray-400 hover:text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Upcoming Reminders */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4 text-blue-600">Upcoming</h3>
          <div className="space-y-3">
            {upcomingReminders.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No upcoming reminders</p>
            ) : (
              upcomingReminders.map(reminder => {
                const status = getReminderStatus(reminder);
                return (
                  <div
                    key={reminder.id}
                    className={`p-4 border rounded-lg ${getStatusColor(status)}`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => toggleReminder(reminder.id)}
                        className="mt-1"
                      >
                        {reminder.completed ? (
                          <CheckCircle className="text-green-600" size={20} />
                        ) : (
                          <Circle className="text-gray-400" size={20} />
                        )}
                      </button>
                      <div className="flex-1">
                        <h4 className={`font-medium ${reminder.completed ? 'line-through' : ''}`}>
                          {reminder.title}
                        </h4>
                        {reminder.description && (
                          <p className={`text-sm mt-1 ${reminder.completed ? 'line-through' : ''}`}>
                            {reminder.description}
                          </p>
                        )}
                        <div className="flex items-center gap-4 mt-2 text-sm">
                          <div className="flex items-center gap-1">
                            {getStatusIcon(status)}
                            {format(reminder.dateTime, 'MMM dd, yyyy HH:mm')}
                          </div>
                          {reminder.recurring && (
                            <span className="text-xs bg-white px-2 py-1 rounded">
                              {reminder.recurring}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => editReminder(reminder)}
                          className="p-1 text-gray-400 hover:text-gray-600"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => deleteReminder(reminder.id)}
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

        {/* Completed Reminders */}
        {completedReminders.length > 0 && (
          <div className="card">
            <h3 className="text-lg font-semibold mb-4 text-green-600">Completed</h3>
            <div className="space-y-3">
              {completedReminders.slice(0, 5).map(reminder => {
                const status = getReminderStatus(reminder);
                return (
                  <div
                    key={reminder.id}
                    className={`p-4 border rounded-lg ${getStatusColor(status)}`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => toggleReminder(reminder.id)}
                        className="mt-1"
                      >
                        <CheckCircle className="text-green-600" size={20} />
                      </button>
                      <div className="flex-1">
                        <h4 className="font-medium line-through text-gray-500">
                          {reminder.title}
                        </h4>
                        {reminder.description && (
                          <p className="text-sm mt-1 line-through text-gray-400">
                            {reminder.description}
                          </p>
                        )}
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            {getStatusIcon(status)}
                            {format(reminder.dateTime, 'MMM dd, yyyy HH:mm')}
                          </div>
                          {reminder.recurring && (
                            <span className="text-xs bg-white px-2 py-1 rounded">
                              {reminder.recurring}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => editReminder(reminder)}
                          className="p-1 text-gray-400 hover:text-gray-600"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => deleteReminder(reminder.id)}
                          className="p-1 text-gray-400 hover:text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              {completedReminders.length > 5 && (
                <p className="text-center text-gray-500 text-sm">
                  Showing 5 of {completedReminders.length} completed reminders
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RemindersManager; 