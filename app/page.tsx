'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

const supabase = createClient();

type Project = { id: string; name: string; status: string; progress: number };
type Task = { id: string; title: string; priority: string; due_date: string | null; project_id: string };
type Data = { name: string; projects: Project[]; tasks: Task[]; members: number };

const card = 'rounded-xl border border-slate-200 bg-white p-5';

export default function Dashboard() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError || !auth.user) throw new Error('Please sign in again.');
      const id = auth.user.id;

      const [profile, projects, tasks, members] = await Promise.all([
        supabase.from('profiles').select('full_name').eq('id', id).maybeSingle(),
        supabase.from('projects').select('id, name, status, progress').order('created_at', { ascending: false }),
        supabase
          .from('tasks')
          .select('id, title, priority, due_date, project_id')
          .eq('assigned_to', id)
          .neq('status', 'Completed')
          .order('due_date', { nullsFirst: false }),
        supabase.from('team_memberships').select('user_id').eq('status', 'active'),
      ]);

      const failed = profile.error || projects.error || tasks.error || members.error;
      if (failed) throw new Error(failed.message);

      setData({
        name: profile.data?.full_name || 'there',
        projects: projects.data ?? [],
        tasks: tasks.data ?? [],
        members: new Set((members.data ?? []).map((m) => m.user_id)).size,
      });
    }

    load().catch((e: Error) => setError(e.message));
  }, []);

  async function signOut() {
    await supabase.auth.signOut();
    window.location.href = '/login';
  }

  const now = new Date();
  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((n) => String(n).padStart(2, '0'))
    .join('-');

  return (
    <main className="min-h-screen bg-[#f7f8fa] p-5 text-slate-800 md:p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <nav className="flex flex-wrap items-center gap-4 text-sm text-violet-700">
          <span className="mr-auto text-xl font-bold text-slate-900">WorkFlow</span>
          <Link href="/projects">Projects</Link>
          <Link href="/teams">Teams</Link>
          <Link href="/availability">Availability</Link>
          <button onClick={signOut}>Sign out</button>
        </nav>

        {error && <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        {!data && !error && <p className="text-sm text-slate-500">Loading your dashboard...</p>}

        {data && (
          <>
            <h1 className="text-3xl font-bold text-slate-900">Welcome, {data.name}</h1>

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                ['Projects', data.projects.length],
                ['My open tasks', data.tasks.length],
                ['My overdue tasks', data.tasks.filter((t) => t.due_date && t.due_date < today).length],
                ['People in my teams', data.members],
              ].map(([label, value]) => (
                <div key={label} className={card}>
                  <p className="text-sm text-slate-500">{label}</p>
                  <p className="mt-2 text-3xl font-bold">{value}</p>
                </div>
              ))}
            </div>

            <section className={card}>
              <h2 className="mb-3 font-bold">My tasks</h2>
              {data.tasks.length === 0 && <p className="text-sm text-slate-500">No open tasks assigned to you.</p>}
              {data.tasks.map((task) => (
                <Link key={task.id} href={`/projects/${task.project_id}`} className="flex justify-between gap-4 border-t border-slate-100 py-3 text-sm">
                  <span className="font-medium">{task.title}</span>
                  <span className="shrink-0 text-slate-500">{task.priority} · {task.due_date ?? 'No deadline'}</span>
                </Link>
              ))}
            </section>

            <section className={card}>
              <h2 className="mb-3 font-bold">Projects</h2>
              {data.projects.length === 0 && (
                <p className="text-sm text-slate-500">
                  No projects yet. <Link href="/teams" className="text-violet-700 underline">Create or join a team</Link> to start.
                </p>
              )}
              {data.projects.map((p) => (
                <Link key={p.id} href={`/projects/${p.id}`} className="flex justify-between gap-4 border-t border-slate-100 py-3 text-sm">
                  <span className="font-medium">{p.name}</span>
                  <span className="shrink-0 text-slate-500">{p.status} · {p.progress}%</span>
                </Link>
              ))}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
