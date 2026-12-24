'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

const supabase = createClient();

type Member = {
  id: string;
  team_id: string;
  user_id: string;
  role: string;
  profiles: { full_name: string } | null;
};
type Team = { id: string; name: string };

const input = 'w-full rounded-lg border border-slate-200 px-3 py-2 text-sm';
const button = 'rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50';
const card = 'rounded-xl border border-slate-200 bg-white p-5';

export default function TeamsPage() {
  const [userId, setUserId] = useState('');
  const [teams, setTeams] = useState<Team[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const { data: auth } = await supabase.auth.getUser();
    setUserId(auth.user?.id ?? '');

    const [t, m, c] = await Promise.all([
      supabase.from('teams').select('id, name').order('created_at'),
      supabase
        .from('team_memberships')
        .select('id, team_id, user_id, role, profiles(full_name)')
        .eq('status', 'active'),
      supabase.from('team_invites').select('team_id, code'),
    ]);

    const failed = t.error || m.error || c.error;
    if (failed) setError(failed.message);
    setTeams(t.data ?? []);
    setMembers((m.data ?? []) as unknown as Member[]);
    setCodes(Object.fromEntries((c.data ?? []).map((r) => [r.team_id, r.code])));
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function run(action: () => PromiseLike<{ error: { message: string } | null }>) {
    setBusy(true);
    setError('');
    const { error } = await action();
    if (error) setError(error.message);
    else {
      setName('');
      setCode('');
      await load();
    }
    setBusy(false);
  }

  return (
    <main className="min-h-screen bg-[#f7f8fa] p-5 md:p-8">
      <div className="mx-auto max-w-3xl space-y-5">
        <div className="flex gap-4 text-sm text-violet-700">
          <Link href="/">Dashboard</Link>
          <Link href="/projects">Projects</Link>
          <button
            onClick={async () => {
            await supabase.auth.signOut();
            window.location.href = '/login';
            }}
        >
         Sign out
        </button>
        </div>
        <h1 className="text-3xl font-bold text-slate-900">Teams</h1>

        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <form
            className={`${card} space-y-3`}
            onSubmit={(e) => {
              e.preventDefault();
              run(() => supabase.rpc('create_team', { team_name: name }));
            }}
          >
            <h2 className="font-semibold">Create a team</h2>
            <input required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} placeholder="Team name" className={input} />
            <button disabled={busy} className={button}>Create</button>
          </form>

          <form
            className={`${card} space-y-3`}
            onSubmit={(e) => {
              e.preventDefault();
              run(() => supabase.rpc('join_team', { invite_code: code }));
            }}
          >
            <h2 className="font-semibold">Join a team</h2>
            <input required value={code} onChange={(e) => setCode(e.target.value)} placeholder="Team code" className={input} />
            <button disabled={busy} className={button}>Join</button>
          </form>
        </div>

        {loading && <p className="text-sm text-slate-500">Loading your teams...</p>}
        {!loading && teams.length === 0 && (
          <p className="text-sm text-slate-500">You are not in a team yet.</p>
        )}

        {teams.map((team) => (
          <section key={team.id} className={card}>
            <h2 className="text-lg font-bold text-slate-900">{team.name}</h2>
            {codes[team.id] && (
              <p className="mt-1 text-sm text-slate-500">
                Join code: <code className="break-all font-semibold">{codes[team.id]}</code>
              </p>
            )}
            <ul className="mt-3 space-y-1 text-sm">
              {members
                .filter((m) => m.team_id === team.id)
                .map((m) => (
                  <li key={m.id}>
                    {m.profiles?.full_name || 'Unnamed student'}
                    {m.user_id === userId && ' (you)'} · {m.role}
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}