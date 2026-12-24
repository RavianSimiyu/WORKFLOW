'use client';

import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

const supabase = createClient();

export type Status = 'To Do' | 'In Progress' | 'Completed';
export type Priority = 'Low' | 'Medium' | 'High';

export type Task = {
  id: string;
  title: string;
  assignee: string;
  priority: Priority;
  status: Status;
  dueDate: string;
};

export type NewTask = {
  title: string;
  assignedTo: string;
  priority: Priority;
  dueDate: string;
};

export type Member = { id: string; name: string };
type Project = { name: string; description: string | null; team_id: string };

export function useProject(projectId: string) {
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const { data: found, error: projectError } = await supabase
      .from('projects')
      .select('name, description, team_id')
      .eq('id', projectId)
      .maybeSingle();

    if (!found) {
      setError(projectError?.message ?? 'Project not found.');
      setLoading(false);
      return;
    }

    const [t, m] = await Promise.all([
      supabase
        .from('tasks')
        .select('id, title, assigned_to, priority, status, due_date')
        .eq('project_id', projectId)
        .order('created_at'),
      supabase
        .from('team_memberships')
        .select('user_id, profiles(full_name)')
        .eq('team_id', found.team_id)
        .eq('status', 'active'),
    ]);

    const failed = t.error || m.error;
    if (failed) setError(failed.message);

    const people = ((m.data ?? []) as unknown as {
      user_id: string;
      profiles: { full_name: string } | null;
    }[]).map((r) => ({ id: r.user_id, name: r.profiles?.full_name || 'Unnamed student' }));

    setProject(found);
    setMembers(people);
    setTasks(
      (t.data ?? []).map((r) => ({
        id: r.id,
        title: r.title,
        assignee: people.find((p) => p.id === r.assigned_to)?.name ?? 'Unassigned',
        priority: r.priority as Priority,
        status: r.status as Status,
        dueDate: r.due_date ?? '',
      }))
    );
    setLoading(false);
  }, [projectId]);

  useEffect(() => {
    load();
  }, [load]);

  // Save a change, keep the project's progress up to date, then reload
  async function save(change: PromiseLike<{ error: { message: string } | null }>) {
    setError('');
    const { error: changeError } = await change;
    if (changeError) {
      setError(changeError.message);
      return false;
    }

    const { data } = await supabase.from('tasks').select('status').eq('project_id', projectId);
    if (data) {
      const done = data.filter((r) => r.status === 'Completed').length;
      const progress = data.length ? Math.round((done / data.length) * 100) : 0;
      const { error: progressError } = await supabase
        .from('projects')
        .update({ progress })
        .eq('id', projectId);
      if (progressError) setError(progressError.message);
    }

    await load();
    return true;
  }

  const addTask = (task: NewTask) =>
    save(
      supabase.from('tasks').insert({
        project_id: projectId,
        title: task.title.trim(),
        assigned_to: task.assignedTo || null,
        priority: task.priority,
        due_date: task.dueDate || null,
      })
    );

  const moveTask = (id: string, status: Status) => {
    setTasks((current) => current.map((t) => (t.id === id ? { ...t, status } : t)));
    return save(supabase.from('tasks').update({ status }).eq('id', id)).then((ok) => {
      if (!ok) load();
    });
  };

  const deleteTask = (id: string) => save(supabase.from('tasks').delete().eq('id', id));

  return { project, tasks, members, loading, error, addTask, moveTask, deleteTask };
}
