import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { seedData } from "./data/store";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import AdminDashboard from "./pages/dashboards/AdminDashboard";
import TeacherDashboard from "./pages/dashboards/TeacherDashboard";
import StudentDashboard from "./pages/dashboards/StudentDashboard";
import { WifiOff, AlertTriangle, Home } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

// Seed demo data once
seedData();

// ─── OFFLINE DETECTOR ─────────────────────────────────────────────────────────
const OfflineDetector = () => {
  const [offline, setOffline] = useState(!navigator.onLine);
  useEffect(() => {
    window.addEventListener("offline", () => setOffline(true));
    window.addEventListener("online", () => setOffline(false));
  }, []);
  if (!offline) return null;
  return (
    <div className="fixed inset-0 z-[999] flex flex-col items-center justify-center bg-gray-900/95 backdrop-blur text-white">
      <WifiOff size={60} className="text-purple-400 mb-5" />
      <h2 className="text-2xl font-bold mb-2">No Internet Connection</h2>
      <p className="text-gray-400 mb-6">Check your network and try again</p>
      <button onClick={() => window.location.reload()} className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 rounded-xl font-medium transition-colors">
        Retry
      </button>
    </div>
  );
};

// ─── PROTECTED ROUTE ──────────────────────────────────────────────────────────
const ProtectedRoute = ({ children, roles }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={`/${user.role}`} replace />;
  return children;
};

// ─── 404 ──────────────────────────────────────────────────────────────────────
const NotFound = () => (
  <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-center p-4">
    <AlertTriangle size={70} className="text-purple-400 mb-5" />
    <h1 className="text-7xl font-bold text-gray-800 dark:text-white mb-2">404</h1>
    <p className="text-gray-500 dark:text-gray-400 mb-8">Page not found</p>
    <Link to="/login" className="flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-semibold transition-colors">
      <Home size={17} /> Go Home
    </Link>
  </div>
);

// ─── APP ──────────────────────────────────────────────────────────────────────
function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <OfflineDetector />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              className: "!rounded-2xl !shadow-lg !border !border-gray-100 dark:!border-gray-700",
              success: { iconTheme: { primary: "#10b981", secondary: "white" } },
              error: { iconTheme: { primary: "#ef4444", secondary: "white" } },
            }}
          />
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/admin/*" element={<ProtectedRoute roles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/teacher/*" element={<ProtectedRoute roles={["teacher"]}><TeacherDashboard /></ProtectedRoute>} />
            <Route path="/student/*" element={<ProtectedRoute roles={["student"]}><StudentDashboard /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;