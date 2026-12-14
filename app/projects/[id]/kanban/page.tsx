'use client';

import { useState } from 'react';
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  type DragEndEvent,
} from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { useParams } from 'next/navigation';
import { Plus, ArrowLeft, Calendar, User, X } from 'lucide-react';
import Link from 'next/link';

type Status = 'To Do' | 'In Progress' | 'Completed';
type Priority = 'Low' | 'Medium' | 'High';

type Task = {
  id: number;
  title: string;
  assignee: string;
  priority: Priority;
  status: Status;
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

const columns: Status[] = ['To Do', 'In Progress', 'Completed'];

function DraggableTask({
  task,
  onDelete,
}: {
  task: Task;
  onDelete: (id: number) => void;
}) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: task.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
  };

  const priorityColors = {
    Low: 'bg-gray-100 text-gray-600',
    Medium: 'bg-blue-100 text-blue-700',
    High: 'bg-orange-100 text-orange-700',
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
    >
      <div
        {...listeners}
        {...attributes}
        className="mb-3 cursor-grab touch-none active:cursor-grabbing"
      >
        <h3 className="font-semibold text-gray-900">{task.title}</h3>
        <p className="mt-1 text-xs text-gray-400">
          Drag this task to another column
        </p>
      </div>

      <span
        className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${
          priorityColors[task.priority]
        }`}
      >
        {task.priority} priority
      </span>

      <div className="mt-4 space-y-2 text-xs text-gray-500">
        <div className="flex items-center gap-2">
          <User size={14} />
          {task.assignee}
        </div>
        <div className="flex items-center gap-2">
          <Calendar size={14} />
          {task.dueDate || 'No deadline'}
        </div>
      </div>

      <button
        onClick={() => onDelete(task.id)}
        className="mt-4 text-xs text-red-500 hover:text-red-700"
      >
        Delete task
      </button>
    </article>
  );
}

function KanbanColumn({
  column,
  tasks,
  onDelete,
}: {
  column: Status;
  tasks: Task[];
  onDelete: (id: number) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `column:${column}`,
  });

  return (
    <section
      ref={setNodeRef}
      className={`rounded-xl p-4 transition-colors ${
        isOver ? 'bg-blue-100' : 'bg-gray-100'
      }`}
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold text-gray-800">{column}</h2>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-gray-600">
          {tasks.length}
        </span>
      </div>

      <div className="min-h-40 space-y-3">
        {tasks.map((task) => (
          <DraggableTask key={task.id} task={task} onDelete={onDelete} />
        ))}

        {tasks.length === 0 && (
          <div className="rounded-lg border border-dashed border-gray-300 p-6 text-center text-sm text-gray-400">
            Drop tasks here
          </div>
        )}
      </div>
    </section>
  );
}

export default function KanbanPage() {
  const params = useParams();
  const id = params.id;

  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (!over) return;

    const target = String(over.id);

    if (!target.startsWith('column:')) return;

    const newStatus = target.replace('column:', '') as Status;

    moveTask(Number(active.id), newStatus);
  }
  const [showModal, setShowModal] = useState(false);

  const [newTask, setNewTask] = useState({
    title: '',
    assignee: '',
    priority: 'Medium' as Priority,
    dueDate: '',
  });

  function moveTask(taskId: number, status: Status) {
    setTasks((current) =>
      current.map((task) => (task.id === taskId ? { ...task, status } : task))
    );
  }

  function addTask() {
    if (!newTask.title.trim()) return;

    setTasks((current) => [
      ...current,
      {
        id: Date.now(),
        title: newTask.title.trim(),
        assignee: newTask.assignee.trim() || 'Unassigned',
        priority: newTask.priority,
        status: 'To Do',
        dueDate: newTask.dueDate,
      },
    ]);

    setNewTask({
      title: '',
      assignee: '',
      priority: 'Medium',
      dueDate: '',
    });

    setShowModal(false);
  }

  function deleteTask(taskId: number) {
    setTasks((current) => current.filter((task) => task.id !== taskId));
  }

  const priorityColors: Record<Priority, string> = {
    Low: 'bg-gray-100 text-gray-600',
    Medium: 'bg-blue-100 text-blue-700',
    High: 'bg-orange-100 text-orange-700',
  };

  return (
    <main className="min-h-screen bg-gray-50 p-5 md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href={`/projects/${id}`}
              className="mb-4 flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900"
            >
              <ArrowLeft size={17} />
              Back to Project
            </Link>

            <h1 className="text-3xl font-bold text-gray-900">Kanban Board</h1>

            <p className="mt-2 text-sm text-gray-500">
              Organize your project tasks and track progress.
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Task
          </button>
        </div>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-3">
            {columns.map((column) => (
              <KanbanColumn
                key={column}
                column={column}
                tasks={tasks.filter((task) => task.status === column)}
                onDelete={deleteTask}
              />
            ))}
          </div>
        </DndContext>

        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Create Task</h2>
                <button onClick={() => setShowModal(false)}>
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                <input
                  value={newTask.title}
                  onChange={(e) =>
                    setNewTask({ ...newTask, title: e.target.value })
                  }
                  placeholder="Task name"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3"
                />

                <input
                  value={newTask.assignee}
                  onChange={(e) =>
                    setNewTask({ ...newTask, assignee: e.target.value })
                  }
                  placeholder="Assignee"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3"
                />

                <select
                  value={newTask.priority}
                  onChange={(e) =>
                    setNewTask({
                      ...newTask,
                      priority: e.target.value as Priority,
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-3"
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>

                <input
                  type="date"
                  value={newTask.dueDate}
                  onChange={(e) =>
                    setNewTask({ ...newTask, dueDate: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-3"
                />
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="rounded-lg border border-gray-300 px-4 py-2"
                >
                  Cancel
                </button>

                <button
                  onClick={addTask}
                  disabled={!newTask.title.trim()}
                  className="rounded-lg bg-blue-600 px-5 py-2 font-medium text-white disabled:opacity-50"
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
