import React from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Task, Note, Reminder, Habit, Goal } from '../types';
import { format, isToday, isBefore } from 'date-fns';
import { CheckCircle, FileText, Bell, Target, TrendingUp, Calendar } from 'lucide-react';

const DashboardOverview: React.FC = () => {
  const [tasks] = useLocalStorage<Task[]>('tasks', []);
  const [notes] = useLocalStorage<Note[]>('notes', []);
  const [reminders] = useLocalStorage<Reminder[]>('reminders', []);
  const [habits] = useLocalStorage<Habit[]>('habits', []);
  const [goals] = useLocalStorage<Goal[]>('goals', []);

  const completedTasks = tasks.filter(task => task.completed);
  const pendingTasks = tasks.filter(task => !task.completed);
  const overdueTasks = pendingTasks.filter(task => task.dueDate && isBefore(task.dueDate, new Date()));
  const todayTasks = pendingTasks.filter(task => task.dueDate && isToday(task.dueDate));

  const overdueReminders = reminders.filter(r => !r.completed && isBefore(r.dateTime, new Date()));
  const todayReminders = reminders.filter(r => !r.completed && isToday(r.dateTime));

  const completedHabitsToday = habits.filter(habit => 
    habit.lastCompleted && isToday(habit.lastCompleted)
  );

  const activeGoals = goals.filter(goal => goal.progress < 100);
  const completedGoals = goals.filter(goal => goal.progress === 100);

  const stats = [
    {
      title: 'Tasks',
      value: `${completedTasks.length}/${tasks.length}`,
      subtitle: 'Completed',
      icon: CheckCircle,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
    },
    {
      title: 'Notes',
      value: notes.length.toString(),
      subtitle: 'Total Notes',
      icon: FileText,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
    },
    {
      title: 'Reminders',
      value: reminders.filter(r => !r.completed).length.toString(),
      subtitle: 'Pending',
      icon: Bell,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200',
    },
    {
      title: 'Habits',
      value: `${completedHabitsToday.length}/${habits.length}`,
      subtitle: 'Today',
      icon: Target,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200',
    },
    {
      title: 'Goals',
      value: `${completedGoals.length}/${goals.length}`,
      subtitle: 'Completed',
      icon: TrendingUp,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      borderColor: 'border-indigo-200',
    },
  ];

  const urgentItems = [
    ...overdueTasks.map(task => ({
      type: 'Task',
      title: task.title,
      date: task.dueDate,
      priority: task.priority,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    })),
    ...overdueReminders.map(reminder => ({
      type: 'Reminder',
      title: reminder.title,
      date: reminder.dateTime,
      priority: 'high',
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    })),
  ].sort((a, b) => new Date(a.date!).getTime() - new Date(b.date!).getTime());

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
        <div className="text-sm text-gray-500">
          {format(new Date(), 'EEEE, MMMM do, yyyy')}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((stat, index) => {
          const IconComponent = stat.icon;
          return (
            <div
              key={index}
              className={`card ${stat.bgColor} ${stat.borderColor} border-2`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-xs text-gray-500">{stat.subtitle}</p>
                </div>
                <div className={`p-3 rounded-full ${stat.bgColor}`}>
                  <IconComponent className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Urgent Items */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4 text-red-600">Urgent Items</h3>
          <div className="space-y-3">
            {urgentItems.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No urgent items</p>
            ) : (
              urgentItems.slice(0, 5).map((item, index) => (
                <div
                  key={index}
                  className={`p-3 border rounded-lg ${item.bgColor} border-red-200`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-900">{item.title}</span>
                        <span className={`px-2 py-1 rounded-full text-xs ${item.color} bg-white`}>
                          {item.type}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        Due: {format(item.date!, 'MMM dd, yyyy')}
                      </p>
                    </div>
                    <Calendar size={16} className="text-gray-400" />
                  </div>
                </div>
              ))
            )}
            {urgentItems.length > 5 && (
              <p className="text-center text-gray-500 text-sm">
                +{urgentItems.length - 5} more urgent items
              </p>
            )}
          </div>
        </div>

        {/* Today's Focus */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4 text-blue-600">Today's Focus</h3>
          <div className="space-y-4">
            {/* Today's Tasks */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Tasks Due Today</h4>
              <div className="space-y-2">
                {todayTasks.length === 0 ? (
                  <p className="text-gray-500 text-sm">No tasks due today</p>
                ) : (
                  todayTasks.slice(0, 3).map(task => (
                    <div key={task.id} className="flex items-center gap-2 p-2 bg-blue-50 rounded">
                      <CheckCircle size={16} className="text-blue-600" />
                      <span className="text-sm text-gray-700">{task.title}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Today's Reminders */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Reminders Today</h4>
              <div className="space-y-2">
                {todayReminders.length === 0 ? (
                  <p className="text-gray-500 text-sm">No reminders today</p>
                ) : (
                  todayReminders.slice(0, 3).map(reminder => (
                    <div key={reminder.id} className="flex items-center gap-2 p-2 bg-orange-50 rounded">
                      <Bell size={16} className="text-orange-600" />
                      <span className="text-sm text-gray-700">{reminder.title}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Habits to Complete */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Habits to Complete</h4>
              <div className="space-y-2">
                {habits.filter(h => !h.lastCompleted || !isToday(h.lastCompleted)).length === 0 ? (
                  <p className="text-gray-500 text-sm">All habits completed today!</p>
                ) : (
                  habits
                    .filter(h => !h.lastCompleted || !isToday(h.lastCompleted))
                    .slice(0, 3)
                    .map(habit => (
                      <div key={habit.id} className="flex items-center gap-2 p-2 bg-purple-50 rounded">
                        <Target size={16} className="text-purple-600" />
                        <span className="text-sm text-gray-700">{habit.title}</span>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors">
            <div className="text-center">
              <CheckCircle className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <span className="text-sm font-medium text-gray-700">Add Task</span>
            </div>
          </button>
          <button className="p-4 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-colors">
            <div className="text-center">
              <FileText className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <span className="text-sm font-medium text-gray-700">Write Note</span>
            </div>
          </button>
          <button className="p-4 border border-gray-200 rounded-lg hover:border-orange-300 hover:bg-orange-50 transition-colors">
            <div className="text-center">
              <Bell className="w-8 h-8 text-orange-600 mx-auto mb-2" />
              <span className="text-sm font-medium text-gray-700">Set Reminder</span>
            </div>
          </button>
          <button className="p-4 border border-gray-200 rounded-lg hover:border-purple-300 hover:bg-purple-50 transition-colors">
            <div className="text-center">
              <Target className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              <span className="text-sm font-medium text-gray-700">Track Habit</span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview; 