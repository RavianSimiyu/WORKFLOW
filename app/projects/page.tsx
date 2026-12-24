'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

import {
  Plus,
  Search,
  FolderKanban,
  CalendarDays,
  Users,
  MoreHorizontal,
  X,
  ArrowUpRight,
} from 'lucide-react';
import { useRouter } from 'next/navigation';

const supabase = createClient();

type Project = {
  id: string;
  name: string;
  description: string | null;
  created_by: string;
  team_id: string;
  due_date: string | null;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  status: 'Planning' | 'In Progress' | 'Completed' | 'On Hold';
  progress: number;
};

const priorityColors: Record<string, string> = {
  Low: 'bg-slate-100 text-slate-600',
  Medium: 'bg-amber-50 text-amber-700',
  High: 'bg-orange-50 text-orange-700',
  Urgent: 'bg-rose-50 text-rose-700',
};

const statusColors: Record<string, string> = {
  Planning: 'bg-slate-100 text-slate-600',
  'In Progress': 'bg-blue-50 text-blue-700',
  Completed: 'bg-emerald-50 text-emerald-700',
  'On Hold': 'bg-amber-50 text-amber-700',
};

export default function ProjectsPage() {
  const router = useRouter();

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [teams, setTeams] = useState<{ id: string; name: string }[]>([]);
 
  const [form, setForm] = useState<{
    name: string;
    description: string;
    deadline: string;
    priority: Project['priority'];
    teamId: string;
  }>({
    name: '',
    description: '',
    deadline: '',
    priority: 'Medium',
    teamId: '',
  });

  useEffect(() => {
    let active = true;
  
    async function loadProjects() {
      try {
        setLoading(true);
        setError(null);
  
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();
  
        if (authError) throw authError;
        if (!user) throw new Error('Please sign in to view your projects.');
  
        const { data, error: queryError } = await supabase
          .from('projects')
          .select(`
            id,
            name,
            description,
            created_by,
            team_id,
            due_date,
            priority,
            status,
            progress
          `)
          .order('created_at', { ascending: false });
  
        if (queryError) throw new Error(queryError.message);

        const { data: teamRows, error: teamError } = await supabase
          .from('teams')
          .select('id, name')
          .order('name');

        if (teamError) throw new Error(teamError.message);
        if (active) setTeams(teamRows ?? []);
  
        if (active) {
          setProjects((data ?? []) as Project[]);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Failed to load projects.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
  
    loadProjects();
  
    return () => {
      active = false;
    };
  }, []);

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesSearch =
        project.name.toLowerCase().includes(search.toLowerCase());

      const matchesFilter = filter === 'All' || project.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [projects, search, filter]);

  async function createProject(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
  
    if (saving) return;
  
    setSaving(true);
    setError(null);
  
    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();
  
      if (authError || !user) {
        throw new Error('You must be signed in to create a project.');
      }
  
      const teamId = form.teamId || teams[0]?.id;
      if (!teamId) throw new Error('Create or join a team first.');
  
      const { data: newProject, error: insertError } = await supabase
        .from('projects')
        .insert({
          name: form.name.trim(),
          description: form.description.trim() || null,
          created_by: user.id,
          team_id: teamId,
          due_date: form.deadline || null,
          priority: form.priority,
          status: 'Planning',
          progress: 0,
        })
        .select()
        .single();
  
      if (insertError) {
        throw new Error(insertError.message);
      }
  
      setProjects((current) => [newProject as Project, ...current]);
  
      setForm({
        name: '',
        description: '',
        deadline: '',
        priority: 'Medium',
        teamId: '',
      });
  
      setShowModal(false);
    } catch (err) {
      console.error('Project creation failed:', err);
      setError(
        err instanceof Error ? err.message : 'Could not create project.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f8fa] p-5 md:p-8">
      <div className="mx-auto max-w-[1400px]">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs text-slate-400">
              <span>Workspace</span>
              <span>/</span>
              <span>Projects</span>
              <a href="/teams" className="ml-3 text-violet-700">Teams</a>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Projects
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Organize, manage and track your team projects.
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-violet-700"
          >
            <Plus size={18} />
            Create Project
          </button>
        </div>

        {/* Statistics */}
        <div className="mb-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: 'Total Projects', value: projects.length },
            {
              label: 'In Progress',
              value: projects.filter((p) => p.status === 'In Progress').length,
            },
            {
              label: 'Completed',
              value: projects.filter((p) => p.status === 'Completed').length,
            },
            {
              label: 'Planning',
              value: projects.filter((p) => p.status === 'Planning').length,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-slate-500">{stat.label}</p>
              <p className="mt-3 text-3xl font-bold text-slate-900">
                {loading ? '—' : stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Search and filters */}
        <div className="mb-6 flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
          <div className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 sm:w-80">
            <Search size={17} className="text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects..."
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none"
          >
            <option>All</option>
            <option>Planning</option>
            <option>In Progress</option>
            <option>Completed</option>
            <option>On Hold</option>
          </select>
        </div>
        
        {loading && (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            Loading your projects...
        </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
         </div>
        )}

        {/* Projects grid */}
        {!loading && filteredProjects.length > 0 && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project) => (
            <article
              key={project.id}
              onClick={() => router.push(`/projects/${project.id}`)}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="mb-4 flex items-start justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <FolderKanban size={21} />
                </div>
                <button className="rounded-lg p-2 text-slate-400 hover:bg-slate-100">
                  <MoreHorizontal size={19} />
                </button>
              </div>

              <div className="mb-3">
                <h3 className="text-base font-bold text-slate-900">
                  {project.name}
                </h3>
                <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">
                  {project.description || 'No description provided.'}
                </p>
              </div>

              <div className="mb-5 flex flex-wrap gap-2">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    statusColors[project.status]
                  }`}
                >
                  {project.status}
                </span>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    priorityColors[project.priority]
                  }`}
                >
                  {project.priority} priority
                </span>
              </div>

              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  Project progress
                </span>
                <span className="text-xs font-bold text-slate-700">
                  {project.progress}%
                </span>
              </div>

              <div className="mb-5 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-violet-500 transition-all"
                  style={{ width: `${project.progress}%` }}
                />
              </div>

              <div className="space-y-3 border-t border-slate-100 pt-4">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Users size={15} />
                  <span>{teams.find((t) => t.id === project.team_id)?.name}</span>
                </div>
                {project.due_date && (
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <CalendarDays size={15} />
                  <span>
                    Due{' '}
                    {new Date(
                      project.due_date + 'T12:00:00'
                    ).toLocaleDateString('en-GB')}
                  </span>
                  <ArrowUpRight size={14} className="ml-auto" />
                </div>
              )}
              </div>
            </article>
          ))}
        </div>
        )}
        

        {!loading && !error && filteredProjects.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <FolderKanban className="mx-auto mb-3 text-slate-300" size={35} />
            <h3 className="font-semibold text-slate-700">No projects found</h3>
            <p className="mt-1 text-sm text-slate-400">
              Try another search or create a new project.
            </p>
          </div>
        )}

        {/* Create project modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4">
            <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Create New Project
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Set up a new project for your team.
                  </p>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={createProject} className="space-y-4">
                {error && <p className="text-sm text-red-700">{error}</p>}
                <div>
                  <label className="mb-1.5 block text-sm font-medium">Team *</label>
                  {teams.length === 0 ? (
                    <a href="/teams" className="text-sm text-violet-700 underline">
                      Create or join a team first
                    </a>
                  ) : (
                    <select
                      value={form.teamId || teams[0].id}
                      onChange={(e) => setForm({ ...form, teamId: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"
                    >
                      {teams.map((t) => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Project name *
                  </label>
                  <input
                    required
                    maxLength={100}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Website Redesign"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Description
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    placeholder="What is this project about?"
                    rows={3}
                    className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                  />
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium">
                      Priority
                    </label>
                    <select
                      value={form.priority}
                      onChange={(e) =>
                        setForm({ ...form, priority: e.target.value as Project['priority']})
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"
                    >
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                      <option>Urgent</option>
                    </select>
                  </div>
                

                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Deadline
                  </label>
                  <input
                    type="date"
                    value={form.deadline}
                    onChange={(e) =>
                      setForm({ ...form, deadline: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                  />
                </div>

                <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
>
                    {saving ? 'Creating...' : 'Create Project'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}