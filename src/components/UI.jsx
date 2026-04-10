import { useEffect, useRef } from "react";

// ─── ANIMATED CARD ────────────────────────────────────────────────────────────
export const Card = ({ children, className = "", hover = true, delay = 0 }) => (
  <div
    className={`bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm
      ${hover ? "hover:shadow-md hover:-translate-y-0.5" : ""}
      transition-all duration-300 ease-out animate-fadeIn ${className}`}
    style={{ animationDelay: `${delay}ms` }}
  >
    {children}
  </div>
);

// ─── STAT CARD ────────────────────────────────────────────────────────────────
export const StatCard = ({ icon: Icon, label, value, color, sub, delay = 0 }) => (
  <Card hover delay={delay}>
    <div className="p-6">
      <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center mb-4 shadow-sm`}>
        <Icon size={22} className="text-white" />
      </div>
      <p className="text-3xl font-bold text-gray-800 dark:text-white">{value}</p>
      <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{label}</p>
      {sub && <p className="text-xs text-emerald-500 mt-1 font-medium">{sub}</p>}
    </div>
  </Card>
);

// ─── BADGE ────────────────────────────────────────────────────────────────────
export const Badge = ({ children, variant = "default" }) => {
  const variants = {
    default: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
    success: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    warning: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    danger:  "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    info:    "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    purple:  "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    pending: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    approved:"bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    rejected:"bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-medium ${variants[variant] || variants.default}`}>
      {children}
    </span>
  );
};

// ─── EMPTY STATE ──────────────────────────────────────────────────────────────
export const EmptyState = ({ icon: Icon, title, sub }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-2xl flex items-center justify-center mb-4">
      <Icon size={28} className="text-gray-400" />
    </div>
    <p className="font-medium text-gray-600 dark:text-gray-300">{title}</p>
    {sub && <p className="text-sm text-gray-400 mt-1">{sub}</p>}
  </div>
);

// ─── MODAL ────────────────────────────────────────────────────────────────────
export const Modal = ({ open, onClose, title, children, size = "md" }) => {
  const overlayRef = useRef();
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;
  const sizes = { sm: "max-w-sm", md: "max-w-md", lg: "max-w-2xl", xl: "max-w-4xl" };

  return (
    <div
      ref={overlayRef}
      onClick={e => e.target === overlayRef.current && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fadeIn"
    >
      <div className={`w-full ${sizes[size]} bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 animate-slideUp`}>
        <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-700">
          <h3 className="font-semibold text-gray-800 dark:text-white text-lg">{title}</h3>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-600 transition-colors">✕</button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

// ─── INPUT ────────────────────────────────────────────────────────────────────
export const Input = ({ label, error, className = "", ...props }) => (
  <div className={className}>
    {label && <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{label}</label>}
    <input
      {...props}
      className={`w-full px-4 py-2.5 rounded-xl border ${error ? "border-red-400 bg-red-50 dark:bg-red-900/10" : "border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800"}
        text-gray-800 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 text-sm`}
    />
    {error && <p className="text-red-500 text-xs mt-1 flex items-center gap-1">⚠ {error}</p>}
  </div>
);

// ─── SELECT ───────────────────────────────────────────────────────────────────
export const Select = ({ label, error, children, className = "", ...props }) => (
  <div className={className}>
    {label && <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{label}</label>}
    <select
      {...props}
      className={`w-full px-4 py-2.5 rounded-xl border ${error ? "border-red-400" : "border-gray-300 dark:border-gray-600"}
        bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-200 text-sm`}
    >
      {children}
    </select>
    {error && <p className="text-red-500 text-xs mt-1">⚠ {error}</p>}
  </div>
);

// ─── BUTTON ───────────────────────────────────────────────────────────────────
export const Btn = ({ children, variant = "primary", size = "md", loading, className = "", ...props }) => {
  const variants = {
    primary: "bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white shadow-sm hover:shadow-md",
    secondary: "bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200",
    danger: "bg-red-500 hover:bg-red-600 text-white",
    success: "bg-emerald-500 hover:bg-emerald-600 text-white",
    ghost: "hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300",
    outline: "border border-purple-300 dark:border-purple-700 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20",
  };
  const sizes = { sm: "px-3 py-1.5 text-xs", md: "px-4 py-2 text-sm", lg: "px-6 py-3 text-base" };
  return (
    <button
      {...props}
      disabled={loading || props.disabled}
      className={`inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed
        ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {loading && <div className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" />}
      {children}
    </button>
  );
};

// ─── PROGRESS BAR ─────────────────────────────────────────────────────────────
export const ProgressBar = ({ value, color = "bg-purple-500", height = "h-2" }) => (
  <div className={`w-full bg-gray-200 dark:bg-gray-700 rounded-full ${height} overflow-hidden`}>
    <div
      className={`${height} rounded-full ${color} transition-all duration-700 ease-out`}
      style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
    />
  </div>
);

// ─── TABLE ────────────────────────────────────────────────────────────────────
export const Table = ({ headers, children, empty }) => (
  <div className="overflow-x-auto rounded-xl border border-gray-100 dark:border-gray-700">
    <table className="w-full">
      <thead className="bg-gray-50 dark:bg-gray-700/50">
        <tr>
          {headers.map(h => (
            <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
        {children}
      </tbody>
    </table>
    {empty}
  </div>
);

export const Td = ({ children, className = "" }) => (
  <td className={`px-5 py-3.5 text-sm text-gray-700 dark:text-gray-300 ${className}`}>{children}</td>
);