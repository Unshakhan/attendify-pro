import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LayoutDashboard, Users, Bell, LogOut, GraduationCap, Calendar, ClipboardList, BarChart3, X, BookOpen, FileText, UserCheck } from "lucide-react";
import { getUnreadCount } from "../data/store";

const navMap = {
  admin: [
    { to: "/admin", icon: LayoutDashboard, label: "Dashboard" },
    { to: "/admin/students", icon: GraduationCap, label: "Students" },
    { to: "/admin/teachers", icon: Users, label: "Teachers" },
    { to: "/admin/leaves", icon: FileText, label: "Leave Requests" },
    { to: "/admin/reports", icon: BarChart3, label: "Reports" },
    { to: "/admin/notifications", icon: Bell, label: "Notifications", notif: true },
  ],
  teacher: [
    { to: "/teacher", icon: LayoutDashboard, label: "Dashboard" },
    { to: "/teacher/attendance", icon: ClipboardList, label: "Attendance" },
    { to: "/teacher/timetable", icon: Calendar, label: "Timetable" },
    { to: "/teacher/leaves", icon: FileText, label: "Leave Requests" },
    { to: "/teacher/notifications", icon: Bell, label: "Notifications", notif: true },
  ],
  student: [
    { to: "/student", icon: LayoutDashboard, label: "Dashboard" },
    { to: "/student/timetable", icon: Calendar, label: "Timetable" },
    { to: "/student/leave", icon: BookOpen, label: "Leave Request" },
    { to: "/student/notifications", icon: Bell, label: "Notifications", notif: true },
  ],
};

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = navMap[user?.role] || [];
  const unread = getUnreadCount(user?.id);

  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-20 lg:hidden animate-fadeIn" onClick={onClose} />
      )}
      <aside className={`fixed top-0 left-0 h-full w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 z-30
        transform transition-transform duration-300 ease-out flex flex-col
        ${isOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"} lg:translate-x-0`}>
        {/* Logo */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-purple-500 to-purple-700 rounded-xl flex items-center justify-center shadow-sm">
              <GraduationCap size={18} className="text-white" />
            </div>
            <div>
              <span className="font-bold text-gray-800 dark:text-white text-base">Attendify</span>
              <p className="text-xs text-gray-400">Pro</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-gray-400 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* User chip */}
        <div className="p-4 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
            <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-sm">{user?.name?.charAt(0).toUpperCase()}</span>
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-gray-800 dark:text-white text-sm truncate">{user?.name}</p>
              <p className="text-xs text-purple-600 dark:text-purple-400 capitalize font-medium">{user?.role}</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {links.map(({ to, icon: Icon, label, notif }) => (
            <NavLink
              key={to}
              to={to}
              end={to.split("/").length === 2}
              onClick={onClose}
              className={({ isActive }) =>
                `group flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                ${isActive
                  ? "bg-purple-600 text-white shadow-sm"
                  : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white"}`
              }
            >
              <div className="flex items-center gap-3">
                <Icon size={17} className="flex-shrink-0 transition-transform duration-200 group-hover:scale-110" />
                {label}
              </div>
              {notif && unread > 0 && (
                <span className="bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center leading-none">
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-gray-100 dark:border-gray-700">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200 group"
          >
            <LogOut size={17} className="transition-transform duration-200 group-hover:-translate-x-0.5" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;