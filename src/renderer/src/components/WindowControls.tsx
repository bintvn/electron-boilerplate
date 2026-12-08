export default function WindowControls() {
  return (
    <div className="flex items-center">
      <button
        onClick={() => window.api.minimize()}
        tabIndex={-1}
        title="Minimize"
        className="w-11 h-9 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors no-drag"
      >
        <svg width="10" height="10" viewBox="0 0 10 10">
          <rect x="1" y="4.5" width="8" height="1.2" rx="0.6" fill="currentColor" />
        </svg>
      </button>

      <button
        onClick={() => window.api.close()}
        tabIndex={-1}
        title="Close to Tray"
        className="w-11 h-9 flex items-center justify-center text-slate-400 hover:text-white hover:bg-rose-500/80 transition-colors no-drag"
      >
        <svg width="10" height="10" viewBox="0 0 10 10">
          <path
            d="M1.5 1.5L8.5 8.5M8.5 1.5L1.5 8.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  );
}
