export const validateEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
export const validatePassword = (p) => p.length >= 6;

export const getAttendanceColor = (p) =>
  p >= 75 ? "text-emerald-500" : p >= 60 ? "text-amber-500" : "text-red-500";

export const getAttendanceBg = (p) =>
  p >= 75 ? "bg-emerald-500" : p >= 60 ? "bg-amber-500" : "bg-red-500";

export const getAttendanceBadge = (p) =>
  p >= 75
    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
    : p >= 60
    ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
    : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";

export const formatDate = (iso) => {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" });
};

export const timeAgo = (iso) => {
  if (!iso) return "";
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "Just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
};

export const uid = () => "id" + Date.now() + Math.random().toString(36).slice(2);