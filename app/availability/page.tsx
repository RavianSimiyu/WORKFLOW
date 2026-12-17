
"use client";

import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  CalendarDays,
  Trash2,
} from "lucide-react";

const HOURS = Array.from({ length: 8 }, (_, i) => i + 9);

function getMonday(date: Date) {
  const result = new Date(date);
  const day = result.getDay();
  result.setDate(result.getDate() - (day === 0 ? 6 : day - 1));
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

export default function AvailabilityPage() {
  const [weekStart, setWeekStart] = useState(() =>
    getMonday(new Date())
  );
  const [selected, setSelected] = useState<string[]>([]);
  const [published, setPublished] = useState<string[]>([]);

  const week = getWeek(weekStart);

  function slotKey(date: string, hour: number) {
    return `${date}-${hour}`;
  }

  function toggleSlot(key: string) {
    if (published.includes(key)) return;

    setSelected((previous) =>
      previous.includes(key)
        ? previous.filter((slot) => slot !== key)
        : [...previous, key]
    );
  }

  function publishAvailability() {
    setPublished((previous) =>
      Array.from(new Set([...previous, ...selected]))
    );
    setSelected([]);
  }

  function removeSlot(key: string) {
    setPublished((previous) =>
      previous.filter((slot) => slot !== key)
    );
  }

  function changeWeek(direction: number) {
    const next = new Date(weekStart);
    next.setDate(next.getDate() + direction * 7);
    setWeekStart(next);
    setSelected([]);
  }

  const publishedCount = published.length;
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
            value="0h"
            description="No active reservations"
            icon={<Clock />}
          />
        </div>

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
                  <>
                    <div
                      key={`label-${hour}`}
                      className="flex items-center text-sm text-slate-500"
                    >
                      {`${hour}:00`}
                    </div>

                    {week.map((day) => {
                      const key = slotKey(day.key, hour);
                      const isPublished = published.includes(key);
                      const isSelected = selected.includes(key);

                      return (
                        <button
                          key={key}
                          onClick={() => toggleSlot(key)}
                          disabled={isPublished}
                          className={`h-12 rounded-lg border text-xs transition ${
                            isPublished
                              ? "border-green-200 bg-green-100 text-green-800 cursor-not-allowed"
                              : isSelected
                              ? "border-blue-400 bg-blue-100 text-blue-800"
                              : "border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50"
                          }`}
                        >
                          {isPublished
                            ? "Published"
                            : isSelected
                            ? "Selected"
                            : "Available"}
                        </button>
                      );
                    })}
                  </>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-slate-500">
              {draftCount} hour(s) selected
            </p>

            <button
              onClick={publishAvailability}
              disabled={draftCount === 0}
              className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Publish availability
            </button>
          </div>
        </section>

        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold">
            Published slots
          </h2>

          {published.length === 0 ? (
            <p className="text-sm text-slate-500">
              You haven't published any availability yet.
            </p>
          ) : (
            <div className="space-y-3">
              {published.map((key) => {
                const parts = key.split("-");
                const hour = Number(parts[3]);
                const date = new Date(
                  Number(parts[0]),
                  Number(parts[1]),
                  Number(parts[2])
                );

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
                        {hour}:00 – {hour + 1}:00
                      </p>
                    </div>

                    <button
                      onClick={() => removeSlot(key)}
                      className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                      aria-label="Remove published slot"
                    >
                      <Trash2 size={18} />
                    </button>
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
