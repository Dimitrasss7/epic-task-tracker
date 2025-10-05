'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { PlusIcon, TrashIcon, MoonIcon, SunIcon } from '@heroicons/react/24/solid';

interface Task {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'in-progress' | 'done';
}

const PRIORITY_COLORS = {
  low: 'bg-green-100 text-green-800',
  medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-red-100 text-red-800'
};

export default function EpicTaskTracker() {
  const [darkMode, setDarkMode] = useState(false);
  const [tasks, setTasks] = useState<{[key: string]: Task[]}>({
    todo: [],
    'in-progress': [],
    done: []
  });

  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium' as Task['priority']
  });

  const addTask = () => {
    if (newTask.title) {
      const task: Task = {
        id: `task-${Date.now()}`,
        ...newTask,
        status: 'todo'
      };
      setTasks(prev => ({
        ...prev,
        todo: [...prev.todo, task]
      }));
      setNewTask({ title: '', description: '', priority: 'medium' });
    }
  };

  const onDragEnd = (result: any) => {
    const { source, destination } = result;
    if (!destination) return;

    const sourceColumn = source.droppableId;
    const destColumn = destination.droppableId;

    const sourceTasks = [...tasks[sourceColumn]];
    const destTasks = [...tasks[destColumn]];

    const [removed] = sourceTasks.splice(source.index, 1);
    removed.status = destColumn as Task['status'];
    destTasks.splice(destination.index, 0, removed);

    setTasks(prev => ({
      ...prev,
      [sourceColumn]: sourceTasks,
      [destColumn]: destTasks
    }));
  };

  const deleteTask = (columnId: string, taskId: string) => {
    setTasks(prev => ({
      ...prev,
      [columnId]: prev[columnId].filter(task => task.id !== taskId)
    }));
  };

  return (
    <div className={`min-h-screen p-4 transition-all duration-300 ${darkMode ? 'bg-gray-900 text-white' : 'bg-white text-black'}`}>
      <motion.div 
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto"
      >
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">🚀 Epic Task Tracker</h1>
          <motion.button 
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setDarkMode(!darkMode)} 
            className="p-2 rounded-full bg-gray-200 dark:bg-gray-700"
          >
            {darkMode ? <SunIcon className="h-6 w-6 text-yellow-500" /> : <MoonIcon className="h-6 w-6 text-purple-500" />}
          </motion.button>
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-gray-100 dark:bg-gray-800 p-6 rounded-2xl shadow-lg mb-6"
        >
          <div className="grid grid-cols-3 gap-4">
            <input 
              type="text"
              placeholder="Название задачи"
              value={newTask.title}
              onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
              className="p-3 bg-white dark:bg-gray-700 rounded-xl"
            />
            <input 
              type="text"
              placeholder="Описание"
              value={newTask.description}
              onChange={(e) => setNewTask(prev => ({ ...prev, description: e.target.value }))}
              className="p-3 bg-white dark:bg-gray-700 rounded-xl"
            />
            <select 
              value={newTask.priority}
              onChange={(e) => setNewTask(prev => ({ ...prev, priority: e.target.value as Task['priority'] }))}
              className="p-3 bg-white dark:bg-gray-700 rounded-xl"
            >
              <option value="low">Низкий</option>
              <option value="medium">Средний</option>
              <option value="high">Высокий</option>
            </select>
          </div>
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={addTask}
            className="w-full p-3 mt-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl flex items-center justify-center"
          >
            <PlusIcon className="h-6 w-6 mr-2" /> Добавить задачу
          </motion.button>
        </motion.div>

        <DragDropContext onDragEnd={onDragEnd}>
          <div className="grid grid-cols-3 gap-6">
            {Object.entries(tasks).map(([columnId, columnTasks]) => (
              <Droppable key={columnId} droppableId={columnId}>
                {(provided) => (
                  <div 
                    {...provided.droppableProps} 
                    ref={provided.innerRef}
                    className="bg-gray-200 dark:bg-gray-700 p-4 rounded-xl"
                  >
                    <h2 className="text-xl font-bold mb-4 capitalize">
                      {columnId.replace('-', ' ')}
                    </h2>
                    <AnimatePresence>
                      {columnTasks.map((task, index) => (
                        <Draggable key={task.id} draggableId={task.id} index={index}>
                          {(provided) => (
                            <motion.div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              initial={{ opacity: 0, y: 50 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, x: -50 }}
                              className={`p-4 mb-4 rounded-xl ${PRIORITY_COLORS[task.priority]} flex justify-between items-start`}
                            >
                              <div>
                                <h3 className="font-bold">{task.title}</h3>
                                <p className="text-sm">{task.description}</p>
                              </div>
                              <motion.button 
                                whileHover={{ scale: 1.2 }}
                                whileTap={{ scale: 0.8 }}
                                onClick={() => deleteTask(columnId, task.id)}
                                className="text-red-500"
                              >
                                <TrashIcon className="h-5 w-5" />
                              </motion.button>
                            </motion.div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </AnimatePresence>
                  </div>
                )}
              </Droppable>
            ))}
          </div>
        </DragDropContext>
      </motion.div>
    </div>
  );
}