
"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  CalendarDays,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const supabase = createClient();
const HOURS = Array.from({ length: 8 }, (_, i) => i + 9);

function getMonday(date: Date) {
  const result = new Date(date);
  const day = result.getDay();
  result.setDate(result.getDate() + (day === 0 ? -6 : 1 - day));
  result.setHours(0, 0, 0, 0);
  return result;
}

function getWeek(start: Date) {
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(start);
    date.setDate(start.getDate() + i);

    return {
      date,
      key: `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`,
      day: date.toLocaleDateString("en", { weekday: "short" }),
    };
  });
}

function slotKey(date: string, hour: number) {
  return `${date}-${hour}`;
}

function keyToDate(key: string) {
  const [year, month, day, hour] = key.split("-").map(Number);
  return new Date(year, month, day, hour, 0, 0, 0);
}

function dateToKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}-${date.getHours()}`;
}

export default function AvailabilityPage() {
  const [weekStart, setWeekStart] = useState(() =>
    getMonday(new Date())
  );

  const [selected, setSelected] = useState<string[]>([]);
  const [published, setPublished] = useState<string[]>([]);
  const [reserved, setReserved] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const week = getWeek(weekStart);

  useEffect(() => {
    async function loadAvailability() {
      setLoading(true);
      setError("");

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setError("Please sign in to view your availability.");
        setLoading(false);
        return;
      }

      const { data, error: fetchError } = await supabase
        .from("availability_slots")
        .select("starts_at, status")
        .eq("contributor_id", user.id)
        .in("status", ["published", "reserved"]);

      if (fetchError) {
        setError(fetchError.message);
        setLoading(false);
        return;
      }

      const publishedSlots: string[] = [];
      const reservedSlots: string[] = [];

      data.forEach((slot) => {
        const key = dateToKey(new Date(slot.starts_at));

        if (slot.status === "published") {
          publishedSlots.push(key);
        } else if (slot.status === "reserved") {
          reservedSlots.push(key);
        }
      });

      setPublished(publishedSlots);
      setReserved(reservedSlots);
      setLoading(false);
    }

    loadAvailability();
  }, []);

  function toggleSlot(key: string) {
    if (published.includes(key) || reserved.includes(key)) return;

    setSelected((previous) =>
      previous.includes(key)
        ? previous.filter((slot) => slot !== key)
        : [...previous, key]
    );
  }

  async function publishAvailability() {
    if (selected.length === 0 || saving) return;

    setSaving(true);
    setError("");
    setMessage("");

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      setError("Please sign in before publishing availability.");
      setSaving(false);
      return;
    }

    const timezone =
      Intl.DateTimeFormat().resolvedOptions().timeZone;

    const rows = selected.map((key) => {
      const start = keyToDate(key);
      const end = new Date(start.getTime() + 60 * 60 * 1000);

      return {
        contributor_id: user.id,
        starts_at: start.toISOString(),
        ends_at: end.toISOString(),
        timezone,
        status: "published",
      };
    });

    const { error: insertError } = await supabase
      .from("availability_slots")
      .insert(rows);

    if (insertError) {
      setError(insertError.message);
      setSaving(false);
      return;
    }

    setPublished((previous) =>
      Array.from(new Set([...previous, ...selected]))
    );

    setSelected([]);
    setMessage("Your availability has been published successfully.");
    setSaving(false);
  }

  function changeWeek(direction: number) {
    const next = new Date(weekStart);
    next.setDate(next.getDate() + direction * 7);
    setWeekStart(next);
    setSelected([]);
  }

  const publishedCount = published.length;
  const reservedCount = reserved.length;
  const draftCount = selected.length;

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-7xl space-y-8">
        <div>
          <p className="text-sm font-medium text-blue-600">
            WORKFLOW / AVAILABILITY
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            My Availability
          </h1>
          <p className="mt-2 text-slate-500">
            Choose the hours you are available to contribute to teams.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <SummaryCard
            title="Available tokens"
            value={`${publishedCount}h`}
            description="Published working hours"
            icon={<Clock />}
          />
          <SummaryCard
            title="Draft hours"
            value={`${draftCount}h`}
            description="Not yet published"
            icon={<CalendarDays />}
          />
          <SummaryCard
            title="Reserved hours"
            value={`${reservedCount}h`}
            description="Hours reserved for commitments"
            icon={<Clock />}
          />
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                Weekly schedule
              </h2>
              <p className="text-sm text-slate-500">
                Select one-hour working slots.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => changeWeek(-1)}
                className="rounded-lg border p-2 hover:bg-slate-50"
                aria-label="Previous week"
              >
                <ChevronLeft size={18} />
              </button>

              <span className="text-sm font-medium">
                {week[0].date.toLocaleDateString("en", {
                  month: "short",
                  day: "numeric",
                })}
                {" – "}
                {week[6].date.toLocaleDateString("en", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>

              <button
                onClick={() => changeWeek(1)}
                className="rounded-lg border p-2 hover:bg-slate-50"
                aria-label="Next week"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          {loading ? (
            <p className="py-8 text-center text-slate-500">
              Loading your availability...
            </p>
          ) : (
            <div className="overflow-x-auto">
              <div className="min-w-[850px]">
                <div className="grid grid-cols-8 gap-2">
                  <div className="p-3 text-sm text-slate-400">
                    Time
                  </div>

                  {week.map((day) => (
                    <div key={day.key} className="p-2 text-center">
                      <div className="text-sm font-medium">
                        {day.day}
                      </div>
                      <div className="text-xs text-slate-400">
                        {day.date.getDate()}
                      </div>
                    </div>
                  ))}

                  {HOURS.map((hour) => (
                    <div key={hour} className="contents">
                      <div className="flex items-center text-sm text-slate-500">
                        {`${hour}:00`}
                      </div>

                      {week.map((day) => {
                        const key = slotKey(day.key, hour);
                        const isPublished = published.includes(key);
                        const isReserved = reserved.includes(key);
                        const isSelected = selected.includes(key);

                        return (
                          <button
                            key={key}
                            onClick={() => toggleSlot(key)}
                            disabled={isPublished || isReserved}
                            className={`h-12 rounded-lg border text-xs transition ${
                              isReserved
                                ? "border-orange-200 bg-orange-100 text-orange-800 cursor-not-allowed"
                                : isPublished
                                ? "border-green-200 bg-green-100 text-green-800 cursor-not-allowed"
                                : isSelected
                                ? "border-blue-400 bg-blue-100 text-blue-800"
                                : "border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50"
                            }`}
                          >
                            {isReserved
                              ? "Reserved"
                              : isPublished
                              ? "Published"
                              : isSelected
                              ? "Selected"
                              : "Available"}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-slate-500">
              {draftCount} hour(s) selected
            </p>

            <button
              onClick={publishAvailability}
              disabled={draftCount === 0 || saving || loading}
              className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {saving ? "Publishing..." : "Publish availability"}
            </button>
          </div>
        </section>

        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold">
            Published slots
          </h2>

          {loading ? (
            <p className="text-sm text-slate-500">Loading slots...</p>
          ) : published.length + reserved.length === 0 ? (
            <p className="text-sm text-slate-500">
              You haven&apos;t published any availability yet.
            </p>
          ) : (
            <div className="space-y-3">
              {[...published, ...reserved]
                .sort((a, b) => keyToDate(a).getTime() - keyToDate(b).getTime())
                .map((key) => {
                const date = keyToDate(key);
                const isReserved = reserved.includes(key);

                return (
                  <div
                    key={key}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div>
                      <p className="font-medium">
                        {date.toLocaleDateString("en", {
                          weekday: "long",
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                      <p className="text-sm text-slate-500">
                        {date.getHours()}:00 – {date.getHours() + 1}:00
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        isReserved
                          ? "bg-orange-100 text-orange-800"
                          : "bg-green-100 text-green-800"
                      }`}
                    >
                      {isReserved ? "Reserved" : "Published"}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function SummaryCard({
  title,
  value,
  description,
  icon,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-slate-500">{title}</p>
        <span className="text-blue-600">{icon}</span>
      </div>
      <p className="text-3xl font-bold">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{description}</p>
    </div>
  );
}
