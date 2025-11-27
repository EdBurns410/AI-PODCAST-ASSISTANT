import React, { useState } from 'react';
import type { Task } from '../types';
import { CheckCircleIcon, RadioButtonUncheckedIcon } from './icons';

interface TaskListProps {
  initialTasks: Task[];
}

const TaskList: React.FC<TaskListProps> = ({ initialTasks }) => {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);

  const handleToggleTask = (id: string) => {
    setTasks(
      tasks.map(task =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const getPriorityColor = (priority: Task['priority']) => {
    switch (priority) {
      case 'now': return 'bg-red-500';
      case 'this week': return 'bg-yellow-500';
      case 'later': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  }

  const getTypeStyling = (type: Task['type']) => {
      switch(type) {
          case 'finance': return 'bg-green-600';
          case 'learning': return 'bg-blue-600';
          case 'health': return 'bg-pink-600';
          case 'admin': return 'bg-gray-600';
          case 'email': return 'bg-teal-600';
          default: return 'bg-purple-600';
      }
  }

  return (
    <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-6 md:p-8 shadow-lg">
      <h2 className="text-2xl font-bold mb-4">Your Orbit Tasks</h2>
      <div className="space-y-3">
        {tasks.map(task => (
          <div
            key={task.id}
            onClick={() => handleToggleTask(task.id)}
            className={`flex items-start space-x-4 p-4 rounded-lg cursor-pointer transition-all duration-200 ${
              task.completed ? 'bg-gray-800 opacity-60' : 'bg-gray-700/50 hover:bg-gray-700'
            }`}
          >
            <div className="flex-shrink-0 pt-1">
              {task.completed ? 
                <CheckCircleIcon className="w-6 h-6 text-green-400" /> : 
                <RadioButtonUncheckedIcon className="w-6 h-6 text-gray-500" />
              }
            </div>
            <div className="flex-grow">
              <p className={`font-medium ${task.completed ? 'line-through text-gray-500' : 'text-gray-100'}`}>
                {task.text}
              </p>
              <div className="flex items-center space-x-4 text-xs text-gray-400 mt-2">
                <span className={`px-2 py-0.5 rounded-full text-white capitalize ${getTypeStyling(task.type)}`}>
                  {task.type}
                </span>
                <span className="flex items-center space-x-1">
                  <span className={`w-2 h-2 rounded-full ${getPriorityColor(task.priority)}`}></span>
                  <span className="capitalize">{task.priority}</span>
                </span>
                <span>{task.time} min</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TaskList;
