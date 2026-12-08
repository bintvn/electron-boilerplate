import { useState } from 'react';
import SpaceBackground from './components/SpaceBackground';
import TitleBar from './components/TitleBar';

interface ActivityItem {
  id: number;
  title: string;
  time: string;
  status: 'success' | 'info' | 'warning';
}

const INITIAL_ACTIVITIES: ActivityItem[] = [
  { id: 1, title: 'Server A restarted', time: 'Just now', status: 'success' },
  { id: 2, title: 'New login detected', time: '2m ago', status: 'warning' },
  { id: 3, title: 'Backup completed', time: '14m ago', status: 'info' },
];

export default function App() {
  const [isRunning, setIsRunning] = useState(false);
  const [activities, setActivities] = useState<ActivityItem[]>(INITIAL_ACTIVITIES);

  const handleRunAction = () => {
    if (isRunning) return;
    setIsRunning(true);

    setTimeout(() => {
      setActivities((prev) => [
        {
          id: Date.now(),
          title: 'Diagnostic sync executed',
          time: 'Just now',
          status: 'success',
        },
        ...prev.slice(0, 4),
      ]);
      setIsRunning(false);
    }, 800);
  };

  return (
    <div className="relative w-screen h-screen bg-[#060812] text-slate-100 flex flex-col overflow-hidden select-none">
      <SpaceBackground />

      <TitleBar />

      <main className="relative z-10 flex-1 flex flex-col px-4 pb-4 overflow-y-auto">
        <div className="pt-28 pb-4 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-400/25 backdrop-blur-md mb-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
            <span className="text-[11px] font-medium tracking-wider uppercase text-sky-300">
              System Telemetry Online
            </span>
          </div>
          <p className="text-xs text-slate-400">Background service active in system tray</p>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="group relative rounded-2xl backdrop-blur-md border border-white/10 p-3.5 hover:border-sky-400/30 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Active Nodes</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            </div>
            <p className="text-2xl font-bold tracking-tight text-white mt-1.5">12</p>
            <p className="text-[11px] text-emerald-400/90 mt-0.5">+2 online today</p>
          </div>

          <div className="group relative rounded-2xl backdrop-blur-md border border-white/10 p-3.5 hover:border-indigo-400/30 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Offline</span>
              <span className="w-2 h-2 rounded-full bg-rose-400 shadow-[0_0_8px_#fb7185]" />
            </div>
            <p className="text-2xl font-bold tracking-tight text-white mt-1.5">3</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Standby mode</p>
          </div>
        </div>

        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-2 px-0.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Recent Activity
            </h2>
            <span className="text-[11px] text-slate-500">{activities.length} events</span>
          </div>

          <div className="space-y-2 overflow-y-auto pr-0.5">
            {activities.map((item) => (
              <div
                key={item.id}
                className="rounded-xl bg-slate-900/40 hover:bg-slate-800/55 backdrop-blur-md border border-white/8 hover:border-white/15 px-3.5 py-2.5 flex items-center justify-between transition-all"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      item.status === 'success'
                        ? 'bg-emerald-400 shadow-[0_0_6px_#34d399]'
                        : item.status === 'warning'
                          ? 'bg-amber-400 shadow-[0_0_6px_#fbbf24]'
                          : 'bg-sky-400 shadow-[0_0_6px_#38bdf8]'
                    }`}
                  />
                  <p className="text-xs font-medium text-slate-200 truncate">{item.title}</p>
                </div>

                <span className="text-[11px] text-slate-500 shrink-0 ml-2">{item.time}</span>
              </div>
            ))}
          </div>
        </div>
      </main>

      <footer className="relative z-10 p-3.5 bg-slate-950/50 backdrop-blur-md border-t border-white/10">
        <button
          onClick={handleRunAction}
          disabled={isRunning}
          className="w-full relative overflow-hidden rounded-xl py-2.5 px-4 text-sm font-semibold text-white bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 active:scale-[0.99] disabled:opacity-60 shadow-[0_0_20px_rgba(56,189,248,0.28)] transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          {isRunning ? (
            <>
              <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Executing Sequence...</span>
            </>
          ) : (
            <>
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span>Run Action</span>
            </>
          )}
        </button>
      </footer>
    </div>
  );
}
