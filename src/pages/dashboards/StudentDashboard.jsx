import { useState, useRef } from "react";
import { Routes, Route } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import NotificationsPage from "../../components/NotificationsPage";
import { useAuth } from "../../context/AuthContext";
import { getStudentAttendancePercent, getStudentAttendanceByMonth, getTimetables, addLeaveRequest, getLeaveRequests } from "../../data/store";
import { formatDate, timeAgo } from "../../utils/helpers";
import { TrendingUp, Send, Calendar, FileText, Upload, X, AlertTriangle, CheckCircle, Clock } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from "recharts";
import { Card, Badge, Btn, EmptyState, ProgressBar } from "../../components/UI";
import toast from "react-hot-toast";

// ─── OVERVIEW ─────────────────────────────────────────────────────────────────
const StudentOverview = () => {
  const { user } = useAuth();
  const pct = getStudentAttendancePercent(user.id);
  const chartData = getStudentAttendanceByMonth(user.id);
  const leaves = getLeaveRequests().filter(l => l.studentId === user.id);
  const pendingLeaves = leaves.filter(l => l.status === "pending").length;

  const statusColor = pct >= 75 ? "from-emerald-500 to-emerald-600" : pct >= 60 ? "from-amber-500 to-amber-600" : "from-red-500 to-red-600";
  const statusMsg = pct >= 75 ? "✓ Great! You're above the 75% requirement" : pct >= 60 ? "⚠ Getting close to the minimum threshold" : "✗ Below 75% — urgent attention needed";

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">My Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">Track your attendance and schedule</p>
      </div>

      {/* Attendance hero card */}
      <div className={`bg-gradient-to-r ${statusColor} rounded-2xl p-6 text-white shadow-lg`}>
        <p className="text-white/70 text-sm mb-2 font-medium">Overall Attendance</p>
        <div className="flex items-end gap-3 mb-4">
          <span className="text-6xl font-bold">{pct}%</span>
          <span className="text-white/70 text-sm mb-2">This semester</span>
        </div>
        <div className="w-full bg-white/20 rounded-full h-3 mb-3">
          <div className="bg-white rounded-full h-3 transition-all duration-1000" style={{ width: `${pct}%` }} />
        </div>
        <p className="text-white/80 text-xs font-medium">{statusMsg}</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <Card>
          <div className="p-4 text-center">
            <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{user.class || "CS-A"}</p>
            <p className="text-gray-500 text-xs mt-1">My Class</p>
          </div>
        </Card>
        <Card>
          <div className="p-4 text-center">
            <p className="text-2xl font-bold text-amber-600">{pendingLeaves}</p>
            <p className="text-gray-500 text-xs mt-1">Pending Leaves</p>
          </div>
        </Card>
        <Card className="col-span-2 sm:col-span-1">
          <div className="p-4 text-center">
            <p className={`text-2xl font-bold ${pct >= 75 ? "text-emerald-600" : "text-red-500"}`}>
              {Math.max(0, Math.ceil(((0.75 * (chartData.reduce((a,b) => a + b.attendance, 0) / (chartData.length || 1))) - pct * (chartData.length || 1) / 100))).toFixed(0)}
            </p>
            <p className="text-gray-500 text-xs mt-1">{pct >= 75 ? "Days buffer" : "Classes to attend"}</p>
          </div>
        </Card>
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <Card>
          <div className="p-5">
            <h3 className="font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
              <TrendingUp size={17} className="text-purple-500" /> Monthly Attendance Trend
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip formatter={v => [`${v}%`, "Attendance"]} />
                <ReferenceLine y={75} stroke="#ef4444" strokeDasharray="4 4" label={{ value: "75%", position: "right", fontSize: 10, fill: "#ef4444" }} />
                <Line type="monotone" dataKey="attendance" stroke="#8b5cf6" strokeWidth={3} dot={{ fill: "#8b5cf6", r: 5, strokeWidth: 2, stroke: "white" }} activeDot={{ r: 7 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {/* Low attendance warning */}
      {pct < 75 && (
        <div className="flex items-start gap-3 p-4 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-2xl animate-pulse-slow">
          <AlertTriangle size={20} className="text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-red-700 dark:text-red-400 text-sm">Low Attendance Warning</p>
            <p className="text-red-600 dark:text-red-300 text-xs mt-0.5">Your attendance is below 75%. You may not be eligible to sit for exams. Please attend classes regularly.</p>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── TIMETABLE ────────────────────────────────────────────────────────────────
const StudentTimetable = () => {
  const { user } = useAuth();
  const timetables = getTimetables().filter(t => t.targetClass === (user.class || "CS-A"));
  const days = ["Monday","Tuesday","Wednesday","Thursday","Friday"];
  const typeColor = { class: "info", exam: "danger", paper: "warning", lab: "purple", extra: "default" };

  return (
    <div className="space-y-5 animate-fadeIn">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">My Timetable</h1>
        <p className="text-gray-500 text-sm">Class {user.class || "CS-A"} schedule</p>
      </div>

      {timetables.length === 0 ? (
        <Card><div className="p-4"><EmptyState icon={Calendar} title="No timetable yet" sub="Your teacher hasn't shared one yet" /></div></Card>
      ) : (
        <div className="space-y-4">
          {timetables.map((tt, i) => (
            <Card key={tt.id} delay={i * 50}>
              <div className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Badge variant={typeColor[tt.type] || "default"}>{tt.type}</Badge>
                  <h3 className="font-semibold text-gray-800 dark:text-white">{tt.title}</h3>
                  <span className="text-xs text-gray-400 ml-auto">{timeAgo(tt.createdAt)}</span>
                </div>
                <div className="space-y-2">
                  {tt.entries.map((e, j) => (
                    <div key={j} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl hover:bg-purple-50 dark:hover:bg-purple-900/10 transition-colors animate-fadeIn" style={{ animationDelay: `${j * 30}ms` }}>
                      <span className="text-xs font-semibold text-purple-600 dark:text-purple-400 w-24 flex-shrink-0">{e.day}</span>
                      <span className="text-xs text-gray-500 flex-shrink-0 w-20">{e.time}</span>
                      <span className="font-medium text-gray-800 dark:text-white text-sm flex-1">{e.subject || tt.title}</span>
                      <span className="text-xs text-gray-400 flex-shrink-0">{e.room}</span>
                      {e.duration && <Badge variant="default">{e.duration}</Badge>}
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── LEAVE REQUEST ────────────────────────────────────────────────────────────
const LeaveRequestPage = () => {
  const { user } = useAuth();
  const fileRef = useRef();
  const [form, setForm] = useState({ leaveType: "medical", fromDate: "", toDate: "", reason: "" });
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const myLeaves = getLeaveRequests().filter(l => l.studentId === user.id);

  const validate = () => {
    const e = {};
    if (!form.fromDate) e.fromDate = "Required";
    if (!form.toDate) e.toDate = "Required";
    if (!form.reason.trim()) e.reason = "Please provide a reason";
    return e;
  };

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (f && f.size > 5 * 1024 * 1024) return toast.error("File must be under 5MB");
    setFile(f || null);
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) return setErrors(e);
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 800));
    addLeaveRequest({
      studentId: user.id,
      leaveType: form.leaveType,
      fromDate: form.fromDate,
      toDate: form.toDate,
      reason: form.reason,
      fileName: file?.name || null,
    });
    setForm({ leaveType: "medical", fromDate: "", toDate: "", reason: "" });
    setFile(null);
    setErrors({});
    setSubmitting(false);
    toast.success("Leave request submitted! Pending admin approval.");
  };

  const statusColor = (s) => ({ pending: "pending", approved: "approved", rejected: "rejected" })[s] || "default";
  const statusIcon = (s) => s === "approved" ? <CheckCircle size={14} /> : s === "rejected" ? <X size={14} /> : <Clock size={14} />;

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Leave Request</h1>
        <p className="text-gray-500 text-sm">Submit and track your leave applications</p>
      </div>

      {/* Form */}
      <Card>
        <div className="p-6">
          <h3 className="font-semibold text-gray-800 dark:text-white mb-5">New Leave Application</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Leave Type</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {["medical","personal","emergency","other"].map(t => (
                  <button key={t} onClick={() => setForm(p => ({ ...p, leaveType: t }))}
                    className={`py-2 px-3 rounded-xl text-sm font-medium border-2 transition-all duration-200 capitalize active:scale-95
                      ${form.leaveType === t ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300" : "border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300"}`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">From Date</label>
                <input type="date" value={form.fromDate} onChange={e => { setForm(p => ({ ...p, fromDate: e.target.value })); setErrors(p => ({ ...p, fromDate: "" })); }}
                  className={`w-full px-4 py-2.5 rounded-xl border ${errors.fromDate ? "border-red-400" : "border-gray-300 dark:border-gray-600"} bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all`} />
                {errors.fromDate && <p className="text-red-500 text-xs mt-1">⚠ {errors.fromDate}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">To Date</label>
                <input type="date" value={form.toDate} onChange={e => { setForm(p => ({ ...p, toDate: e.target.value })); setErrors(p => ({ ...p, toDate: "" })); }}
                  className={`w-full px-4 py-2.5 rounded-xl border ${errors.toDate ? "border-red-400" : "border-gray-300 dark:border-gray-600"} bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all`} />
                {errors.toDate && <p className="text-red-500 text-xs mt-1">⚠ {errors.toDate}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Reason</label>
              <textarea rows={3} value={form.reason} onChange={e => { setForm(p => ({ ...p, reason: e.target.value })); setErrors(p => ({ ...p, reason: "" })); }}
                placeholder="Explain your reason..."
                className={`w-full px-4 py-2.5 rounded-xl border ${errors.reason ? "border-red-400" : "border-gray-300 dark:border-gray-600"} bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all resize-none`} />
              {errors.reason && <p className="text-red-500 text-xs mt-1">⚠ {errors.reason}</p>}
            </div>

            {/* File upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Supporting Document <span className="text-gray-400 font-normal">(optional)</span>
              </label>
              <input ref={fileRef} type="file" accept="image/*,.pdf" onChange={handleFileChange} className="hidden" />
              {file ? (
                <div className="flex items-center gap-3 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-xl border border-purple-200 dark:border-purple-800">
                  <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                    <FileText size={16} className="text-purple-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-800 dark:text-white flex-1 truncate">{file.name}</span>
                  <button onClick={() => { setFile(null); fileRef.current.value = ""; }} className="text-red-400 hover:text-red-600 transition-colors">
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <button onClick={() => fileRef.current.click()}
                  className="w-full flex items-center justify-center gap-2 p-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl text-gray-500 dark:text-gray-400 hover:border-purple-400 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/10 transition-all duration-200 text-sm">
                  <Upload size={17} /> Upload medical report / document
                </button>
              )}
            </div>

            <Btn variant="primary" size="lg" loading={submitting} onClick={handleSubmit} className="w-full">
              {!submitting && <><Send size={16} /> Submit Leave Request</>}
            </Btn>
          </div>
        </div>
      </Card>

      {/* My leaves */}
      <div>
        <h3 className="font-semibold text-gray-800 dark:text-white mb-3">My Leave History</h3>
        {myLeaves.length === 0 ? (
          <Card><div className="p-4"><EmptyState icon={FileText} title="No leave requests yet" /></div></Card>
        ) : (
          <div className="space-y-3">
            {myLeaves.map((l, i) => (
              <Card key={l.id} delay={i * 40}>
                <div className="p-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="purple">{l.leaveType}</Badge>
                      <span className="text-xs text-gray-400">{timeAgo(l.createdAt)}</span>
                    </div>
                    <p className="text-sm font-medium text-gray-800 dark:text-white">{formatDate(l.fromDate)} → {formatDate(l.toDate)}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{l.reason}</p>
                    {l.fileName && <p className="text-xs text-blue-500 mt-1">📎 {l.fileName}</p>}
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    {statusIcon(l.status)}
                    <Badge variant={statusColor(l.status)}>{l.status}</Badge>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ─── ROOT ─────────────────────────────────────────────────────────────────────
const StudentDashboard = () => (
  <DashboardLayout>
    <Routes>
      <Route index element={<StudentOverview />} />
      <Route path="timetable" element={<StudentTimetable />} />
      <Route path="leave" element={<LeaveRequestPage />} />
      <Route path="notifications" element={<NotificationsPage />} />
    </Routes>
  </DashboardLayout>
);

export default StudentDashboard;