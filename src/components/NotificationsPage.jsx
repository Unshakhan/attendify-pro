import { useState } from "react";
import { Bell, CheckCheck, Trash2, Info, AlertTriangle, CheckCircle, XCircle, FileText } from "lucide-react";
import { getUserNotifications, markNotifRead, markAllRead, getNotifications, saveNotifications } from "../data/store";
import { useAuth } from "../context/AuthContext";
import { Badge, Btn, EmptyState } from "./UI";
import { timeAgo } from "../utils/helpers";

const iconMap = {
  leave_request: FileText,
  leave_approved: CheckCircle,
  leave_rejected: XCircle,
  low_attendance: AlertTriangle,
  attendance_warning: AlertTriangle,
  timetable: Bell,
  info: Info,
  default: Bell,
};

const colorMap = {
  leave_request: "text-blue-500 bg-blue-50 dark:bg-blue-900/20",
  leave_approved: "text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20",
  leave_rejected: "text-red-500 bg-red-50 dark:bg-red-900/20",
  low_attendance: "text-amber-500 bg-amber-50 dark:bg-amber-900/20",
  attendance_warning: "text-amber-500 bg-amber-50 dark:bg-amber-900/20",
  timetable: "text-purple-500 bg-purple-50 dark:bg-purple-900/20",
  info: "text-blue-500 bg-blue-50 dark:bg-blue-900/20",
  default: "text-gray-500 bg-gray-100 dark:bg-gray-700",
};

const NotificationsPage = () => {
  const { user } = useAuth();
  const [filter, setFilter] = useState("all");
  const [, forceUpdate] = useState(0);
  const refresh = () => forceUpdate(n => n + 1);

  const notifs = getUserNotifications(user.id);
  const filtered = filter === "unread" ? notifs.filter(n => !n.read) : notifs;

  const handleRead = (id) => { markNotifRead(id, user.id); refresh(); };
  const handleReadAll = () => { markAllRead(user.id); refresh(); };

  const handleDelete = (id) => {
    const all = getNotifications().filter(n => n.id !== id);
    saveNotifications(all);
    refresh();
  };

  const unreadCount = notifs.filter(n => !n.read).length;

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Notifications</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
            {unreadCount > 0 ? `${unreadCount} unread` : "All caught up!"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {["all", "unread"].map(f => (
            <button key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-xl text-sm font-medium transition-all duration-200 capitalize
                ${filter === f ? "bg-purple-600 text-white shadow-sm" : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-purple-300"}`}
            >
              {f}
            </button>
          ))}
          {unreadCount > 0 && (
            <Btn variant="ghost" size="sm" onClick={handleReadAll}>
              <CheckCheck size={15} /> Mark all read
            </Btn>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4">
          <EmptyState icon={Bell} title="No notifications" sub={filter === "unread" ? "All notifications are read" : "You're all caught up!"} />
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((n, i) => {
            const Icon = iconMap[n.type] || iconMap.default;
            const color = colorMap[n.type] || colorMap.default;
            return (
              <div
                key={n.id}
                onClick={() => !n.read && handleRead(n.id)}
                className={`group flex items-start gap-4 p-4 rounded-2xl border transition-all duration-200 cursor-pointer animate-fadeIn
                  ${n.read
                    ? "bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 opacity-70"
                    : "bg-purple-50/50 dark:bg-purple-900/10 border-purple-200 dark:border-purple-800 hover:border-purple-300 shadow-sm"
                  }`}
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
                  <Icon size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-gray-800 dark:text-white">{n.title}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">{n.message}</p>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      {!n.read && <span className="w-2 h-2 bg-purple-500 rounded-full flex-shrink-0" />}
                      <button
                        onClick={e => { e.stopPropagation(); handleDelete(n.id); }}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-red-400 transition-all duration-200"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs text-gray-400">{timeAgo(n.createdAt)}</span>
                    {n.status && (
                      <Badge variant={n.status === "approved" ? "approved" : n.status === "rejected" ? "rejected" : "pending"}>
                        {n.status}
                      </Badge>
                    )}
                    {!n.read && <Badge variant="purple">New</Badge>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;