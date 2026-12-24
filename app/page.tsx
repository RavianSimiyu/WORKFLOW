'use client';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  CalendarDays,
  Users,
  BarChart3,
  Settings,
  Search,
  Bell,
  Plus,
  ChevronDown,
  MoreHorizontal,
  Clock3,
  ArrowUpRight,
  CircleCheck,
  CircleDashed,
  AlertCircle,
  Menu,
  X,
  Command,
} from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const projects = [
  {
    name: 'Website Redesign',
    department: 'Marketing',
    progress: 75,
    tasks: '18/24',
    color: 'bg-violet-500',
    initials: 'JD',
    owner: 'James',
    status: 'On track',
  },
  {
    name: 'Mobile Application',
    department: 'Development',
    progress: 45,
    tasks: '9/20',
    color: 'bg-blue-500',
    initials: 'SK',
    owner: 'Sarah',
    status: 'In progress',
  },
  {
    name: 'Brand Strategy',
    department: 'Design',
    progress: 90,
    tasks: '27/30',
    color: 'bg-emerald-500',
    initials: 'AM',
    owner: 'Alex',
    status: 'On track',
  },
];

const tasks = [
  {
    name: 'Finalize homepage design',
    project: 'Website Redesign',
    date: 'Today',
    person: 'JD',
    status: 'In Progress',
    priority: 'High',
  },
  {
    name: 'Review mobile wireframes',
    project: 'Mobile Application',
    date: 'Today',
    person: 'SK',
    status: 'In Review',
    priority: 'Medium',
  },
  {
    name: 'Prepare brand guidelines',
    project: 'Brand Strategy',
    date: 'Tomorrow',
    person: 'AM',
    status: 'To Do',
    priority: 'Low',
  },
  {
    name: 'Approve landing page copy',
    project: 'Website Redesign',
    date: 'Dec 16',
    person: 'JD',
    status: 'To Do',
    priority: 'High',
  },
];

const navigation = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'My Tasks', icon: CheckSquare, count: '8' },
  { label: 'Projects', icon: FolderKanban },
  { label: 'Calendar', icon: CalendarDays },
  { label: 'Team', icon: Users },
  { label: 'Reports', icon: BarChart3 },
];

export default function Home() {
  const [activeNav, setActiveNav] = useState('Dashboard');
  const [mobileMenu, setMobileMenu] = useState(false);
  const router = useRouter();

  const stats = [
    {
      label: 'Active Projects',
      value: '12',
      change: '+2 this month',
      icon: FolderKanban,
      color: 'text-violet-600',
      bg: 'bg-violet-50',
    },
    {
      label: 'Total Tasks',
      value: '148',
      change: '36 completed',
      icon: CheckSquare,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      label: 'Team Members',
      value: '24',
      change: 'Across 4 teams',
      icon: Users,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
    {
      label: 'Overdue Tasks',
      value: '5',
      change: 'Needs attention',
      icon: AlertCircle,
      color: 'text-rose-600',
      bg: 'bg-rose-50',
    },
  ];

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-slate-800">
      <div className="flex min-h-screen">
        {/* Mobile overlay */}
        {mobileMenu && (
          <div
            className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
            onClick={() => setMobileMenu(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#171923] text-white transition-transform lg:static lg:translate-x-0 ${
            mobileMenu ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex h-20 items-center justify-between px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600">
                <Command size={21} />
              </div>
              <span className="text-xl font-bold tracking-tight">WorkFlow</span>
            </div>
            <button onClick={() => setMobileMenu(false)} className="lg:hidden">
              <X size={20} />
            </button>
          </div>

          <div className="mx-4 mb-7 rounded-xl bg-white/[0.07] p-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500 font-semibold">
                W
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">Workspace</p>
                <p className="text-xs text-slate-400">My Organization</p>
              </div>
              <ChevronDown size={16} className="text-slate-400" />
            </div>
          </div>

          <div className="px-4">
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
              Workspace
            </p>

            <nav className="space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.label;

                return (
                  <button
                    key={item.label}
                    onClick={() => {
                      setActiveNav(item.label);
                      setMobileMenu(false);

                      if (item.label === 'Projects') {
                        router.push('/projects');
                      } else if (item.label === 'Team') {
                        router.push('/teams');
                      } else if (item.label === 'Dashboard') {
                        router.push('/');
                      }
                    }}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                      active
                        ? 'bg-violet-600 text-white shadow-lg shadow-violet-950/20'
                        : 'text-slate-400 hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    <Icon size={18} />
                    <span className="flex-1 text-left">{item.label}</span>
                    {item.count && (
                      <span className="rounded-md bg-white/10 px-2 py-0.5 text-xs">
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-9 px-4">
            <div className="mb-3 flex items-center justify-between px-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                Management
              </p>
              <Plus size={15} className="text-slate-500" />
            </div>

            <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-400 hover:bg-white/[0.06] hover:text-white">
              <Settings size={18} />
              Settings
            </button>
          </div>

          <div className="mt-auto border-t border-white/[0.08] p-4">
            <div className="flex items-center gap-3 rounded-lg p-2 hover:bg-white/[0.05]">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-500 text-sm font-bold text-white">
                JD
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">John Doe</p>
                <p className="text-xs text-slate-400">Administrator</p>
              </div>
              <MoreHorizontal size={18} className="text-slate-400" />
            </div>
          </div>
        </aside>

        {/* Main content */}
        <main className="min-w-0 flex-1">
          {/* Header */}
          <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 backdrop-blur-md md:px-8">
            <div className="flex items-center gap-3">
              <button onClick={() => setMobileMenu(true)} className="lg:hidden">
                <Menu size={22} />
              </button>
              <div>
                <p className="text-sm font-semibold">{activeNav}</p>
                <p className="hidden text-xs text-slate-400 sm:block">
                  Workspace / {activeNav}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden h-10 w-64 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 md:flex">
                <Search size={17} className="text-slate-400" />
                <input
                  placeholder="Search anything..."
                  className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                />
                <span className="rounded border border-slate-200 bg-white px-1.5 text-[10px] text-slate-400">
                  ⌘K
                </span>
              </div>

              <button className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50">
                <Bell size={18} />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
              </button>

              <button className="hidden items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 sm:flex">
                <Plus size={17} />
                New Project
              </button>
            </div>
          </header>

          <div className="mx-auto max-w-[1500px] p-5 md:p-8">
            {/* Welcome */}
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
                  Good morning, John 👋
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                Here&apos;s what&apos;s happening with your workspace today.
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <CalendarDays size={16} />
                Sunday, December 13, 2026
              </div>
            </div>

            {/* Statistics */}
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-500">
                        {stat.label}
                      </p>
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-lg ${stat.bg} ${stat.color}`}
                      >
                        <Icon size={19} />
                      </div>
                    </div>
                    <div className="mt-4 flex items-end justify-between">
                      <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                        {stat.value}
                      </h2>
                      <span className="text-xs text-slate-400">
                        {stat.change}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Project overview */}
            <section className="mb-8 rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm md:p-6">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-slate-900">Project Overview</h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Track the progress of your active projects.
                  </p>
                </div>
                <button className="text-sm font-semibold text-violet-600 hover:text-violet-700">
                  View all <ArrowUpRight size={15} className="inline" />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs text-slate-400">
                      <th className="pb-3 font-medium">Project</th>
                      <th className="pb-3 font-medium">Owner</th>
                      <th className="pb-3 font-medium">Tasks</th>
                      <th className="pb-3 font-medium">Progress</th>
                      <th className="pb-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((project) => (
                      <tr
                        key={project.name}
                        className="border-b border-slate-50 last:border-0"
                      >
                        <td className="py-4">
                          <p className="text-sm font-semibold text-slate-800">
                            {project.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {project.department}
                          </p>
                        </td>
                        <td className="py-4">
                          <div className="flex items-center gap-2">
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-[10px] font-bold">
                              {project.initials}
                            </span>
                            <span className="text-sm text-slate-600">
                              {project.owner}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 text-sm text-slate-500">
                          {project.tasks}
                        </td>
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className={`h-full rounded-full ${project.color}`}
                                style={{ width: `${project.progress}%` }}
                              />
                            </div>
                            <span className="text-xs font-semibold text-slate-600">
                              {project.progress}%
                            </span>
                          </div>
                        </td>
                        <td className="py-4">
                          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                            {project.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Tasks and activity */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
              <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm xl:col-span-2">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h2 className="font-bold text-slate-900">Upcoming Tasks</h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Tasks that need your attention.
                    </p>
                  </div>
                  <button className="text-sm font-semibold text-violet-600">
                    View all
                  </button>
                </div>

                <div className="space-y-1">
                  {tasks.map((task) => (
                    <div
                      key={task.name}
                      className="flex items-center gap-3 rounded-lg px-2 py-3 transition hover:bg-slate-50"
                    >
                      <CircleDashed
                        size={19}
                        className="shrink-0 text-slate-300"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {task.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {task.project}
                        </p>
                      </div>
                      <span
                        className={`hidden rounded-full px-2 py-1 text-[10px] font-semibold sm:block ${
                          task.priority === 'High'
                            ? 'bg-rose-50 text-rose-600'
                            : task.priority === 'Medium'
                            ? 'bg-amber-50 text-amber-600'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {task.priority}
                      </span>
                      <span className="hidden text-xs text-slate-500 sm:block">
                        {task.date}
                      </span>
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet-100 text-[10px] font-bold text-violet-700">
                        {task.person}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h2 className="font-bold text-slate-900">Team Activity</h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Recent workspace updates.
                    </p>
                  </div>
                  <MoreHorizontal size={19} className="text-slate-400" />
                </div>

                <div className="space-y-5">
                  {[
                    {
                      initials: 'SK',
                      name: 'Sarah Kim',
                      action: 'completed a task',
                      target: 'Design homepage',
                      time: '10 min ago',
                      color: 'bg-blue-100 text-blue-700',
                    },
                    {
                      initials: 'AM',
                      name: 'Alex Morgan',
                      action: 'created a project',
                      target: 'Brand Strategy',
                      time: '1 hour ago',
                      color: 'bg-emerald-100 text-emerald-700',
                    },
                    {
                      initials: 'JD',
                      name: 'James Doe',
                      action: 'updated a task',
                      target: 'Website layout',
                      time: '2 hours ago',
                      color: 'bg-violet-100 text-violet-700',
                    },
                  ].map((activity) => (
                    <div key={activity.name} className="flex gap-3">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${activity.color}`}
                      >
                        {activity.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs leading-5 text-slate-600">
                          <span className="font-semibold text-slate-800">
                            {activity.name}
                          </span>{' '}
                          {activity.action}{' '}
                          <span className="font-semibold text-slate-800">
                            {activity.target}
                          </span>
                        </p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          {activity.time}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Footer */}
            <footer className="mt-8 border-t border-slate-200 pt-5 text-center text-xs text-slate-400">
              WorkFlow · Your work. One workspace.
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}