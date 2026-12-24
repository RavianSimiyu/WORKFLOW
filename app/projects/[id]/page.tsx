'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  MoreHorizontal,
  Plus,
  Users,
  X,
} from 'lucide-react';

type Task = {
  id: number;
  title: string;
  assignee: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'To Do' | 'In Progress' | 'Completed';
  dueDate: string;
};

const initialTasks: Task[] = [
  {
    id: 1,
    title: 'Research competitor websites',
    assignee: 'Alex Morgan',
    priority: 'High',
    status: 'Completed',
    dueDate: '2026-12-15',
  },
  {
    id: 2,
    title: 'Create homepage wireframes',
    assignee: 'Sarah Chen',
    priority: 'High',
    status: 'In Progress',
    dueDate: '2026-12-18',
  },
  {
    id: 3,
    title: 'Design website components',
    assignee: 'James Wilson',
    priority: 'Medium',
    status: 'To Do',
    dueDate: '2026-12-22',
  },
  {
    id: 4,
    title: 'Review designs with the team',
    assignee: 'Alex Morgan',
    priority: 'Low',
    status: 'To Do',
    dueDate: '2026-12-25',
  },
];

export default function ProjectDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const projectId = params.id;

  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [showModal, setShowModal] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    assignee: '',
    priority: 'Medium' as Task['priority'],
    dueDate: '',
  });

  const completed = tasks.filter((task) => task.status === 'Completed').length;

  const progress =
    tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100);

  function addTask() {
    if (!newTask.title.trim()) return;

    const task: Task = {
      id: Date.now(),
      title: newTask.title,
      assignee: newTask.assignee || 'Unassigned',
      priority: newTask.priority,
      status: 'To Do',
      dueDate: newTask.dueDate,
    };

    setTasks((current) => [...current, task]);
    setNewTask({
      title: '',
      assignee: '',
      priority: 'Medium',
      dueDate: '',
    });
    setShowModal(false);
  }

  function changeStatus(id: number) {
    setTasks((current) =>
      current.map((task) => {
        if (task.id !== id) return task;

        const order: Record<Task['status'], Task['status']> = {
          'To Do': 'In Progress',
          'In Progress': 'Completed',
          Completed: 'To Do',
        };
        const nextStatus = order[task.status];

        return { ...task, status: nextStatus };
      })
    );
  }

  const priorityStyle = {
    Low: 'bg-gray-100 text-gray-600',
    Medium: 'bg-blue-100 text-blue-700',
    High: 'bg-orange-100 text-orange-700',
  };

  const statusStyle = {
    'To Do': 'bg-gray-100 text-gray-600',
    'In Progress': 'bg-blue-100 text-blue-700',
    Completed: 'bg-green-100 text-green-700',
  };

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        <button
          onClick={() => router.push('/projects')}
          className="mb-6 flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900"
        >
          <ArrowLeft size={18} />
          Back to Projects
        </button>

        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="mb-2 text-sm font-medium text-blue-600">
              Project / {projectId}
            </p>
            <h1 className="text-3xl font-bold text-gray-900">
              Website Redesign
            </h1>
            <p className="mt-2 text-gray-500">
              Redesign the company website and improve the user experience.
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Task
          </button>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="mb-3 flex items-center gap-2 text-gray-500">
              <CheckCircle2 size={18} />
              <span className="text-sm">Completed Tasks</span>
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {completed}/{tasks.length}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="mb-3 flex items-center gap-2 text-gray-500">
              <Clock size={18} />
              <span className="text-sm">In Progress</span>
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {tasks.filter((t) => t.status === 'In Progress').length}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="mb-3 flex items-center gap-2 text-gray-500">
              <Users size={18} />
              <span className="text-sm">Team Members</span>
            </div>
            <p className="text-3xl font-bold text-gray-900">3</p>
          </div>
        </div>

        <section className="mb-8 rounded-xl border border-gray-200 bg-white p-6">
          <div className="mb-3 flex justify-between">
            <h2 className="font-semibold text-gray-900">Project Progress</h2>
            <span className="font-semibold text-blue-600">{progress}%</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-100 p-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Project Tasks
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Manage and track your project tasks.
              </p>
            </div>
            <span className="text-sm text-gray-500">{tasks.length} tasks</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-6 py-4 font-medium">Task</th>
                  <th className="px-6 py-4 font-medium">Assignee</th>
                  <th className="px-6 py-4 font-medium">Priority</th>
                  <th className="px-6 py-4 font-medium">Due Date</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {tasks.map((task) => (
                  <tr key={task.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">
                      <div className="flex items-center gap-3">
                        {task.status === 'Completed' ? (
                          <CheckCircle2 size={18} className="text-green-500" />
                        ) : (
                          <Circle size={18} className="text-gray-400" />
                        )}
                        {task.title}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{task.assignee}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          priorityStyle[task.priority]
                        }`}
                      >
                        {task.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {task.dueDate || 'Not set'}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                          statusStyle[task.status]
                        }`}
                      >
                        {task.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => changeStatus(task.id)}
                        className="whitespace-nowrap text-xs font-medium text-blue-600 hover:text-blue-800"
                      >
                        Next status
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {tasks.length === 0 && (
            <p className="p-8 text-center text-gray-500">
              No tasks yet. Add your first task!
            </p>
          )}
        </section>

        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">
                  Create New Task
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-700"
                >
                  <X size={22} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Task Name *
                  </label>
                  <input
                    value={newTask.title}
                    onChange={(e) =>
                      setNewTask({ ...newTask, title: e.target.value })
                    }
                    placeholder="Enter task name"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Assignee
                  </label>
                  <input
                    value={newTask.assignee}
                    onChange={(e) =>
                      setNewTask({ ...newTask, assignee: e.target.value })
                    }
                    placeholder="Employee name"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Priority
                  </label>
                  <select
                    value={newTask.priority}
                    onChange={(e) =>
                      setNewTask({
                        ...newTask,
                        priority: e.target.value as Task['priority'],
                      })
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-3"
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={newTask.dueDate}
                    onChange={(e) =>
                      setNewTask({ ...newTask, dueDate: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-3"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700"
                >
                  Cancel
                </button>
                <button
                  onClick={addTask}
                  disabled={!newTask.title.trim()}
                  className="rounded-lg bg-blue-600 px-5 py-2 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Create Task
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
