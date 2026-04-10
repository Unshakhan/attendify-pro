import { useState, useCallback } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import NotificationsPage from "../../components/NotificationsPage";
import { getStudents, getTeachers, getAttendance, getStudentAttendancePercent, getLeaveRequests, saveLeaveRequests, addNotification, getTimetables, getUsers, get, set } from "../../data/store";
import { getAttendanceColor, getAttendanceBg, getAttendanceBadge, formatDate, timeAgo } from "../../utils/helpers";
import { Users, GraduationCap, TrendingUp, Bell, Plus, Trash2, Edit, BarChart3, AlertTriangle, FileText, CheckCircle, XCircle, Calendar, Clock } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from "recharts";
import { Card, StatCard, Badge, Btn, EmptyState, Modal, Input, Select, Table, Td } from "../../components/UI";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";

// ─── OVERVIEW ─────────────────────────────────────────────────────────────────
const Overview = () => {
  const students = getStudents();
  const teachers = getTeachers();
  const leaves = getLeaveRequests().filter(l => l.status === "pending");
  const avgAtt = students.length
    ? Math.round(students.reduce((a, s) => a + getStudentAttendancePercent(s.id), 0) / students.length)
    : 0;

  const chartData = students.slice(0, 6).map(s => ({
    name: s.name.split(" ")[0],
    attendance: getStudentAttendancePercent(s.id),
  }));

  const lowStudents = students.filter(s => getStudentAttendancePercent(s.id) < 75);

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Admin Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">Institution overview</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={GraduationCap} label="Total Students" value={students.length} color="bg-purple-500" sub="+2 this month" delay={0} />
        <StatCard icon={Users} label="Total Teachers" value={teachers.length} color="bg-blue-500" sub="Active faculty" delay={50} />
        <StatCard icon={TrendingUp} label="Avg Attendance" value={`${avgAtt}%`} color="bg-emerald-500" sub="Overall rate" delay={100} />
        <StatCard icon={FileText} label="Pending Leaves" value={leaves.length} color="bg-amber-500" sub="Need review" delay={150} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="p-5">
            <h3 className="font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
              <BarChart3 size={17} className="text-purple-500" /> Student Attendance
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} />
                <Tooltip formatter={(v) => [`${v}%`, "Attendance"]} />
                <Bar dataKey="attendance" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={entry.attendance >= 75 ? "#10b981" : entry.attendance >= 60 ? "#f59e0b" : "#ef4444"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <div className="p-5">
            <h3 className="font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
              <AlertTriangle size={17} className="text-red-500" /> Low Attendance Alerts
            </h3>
            {lowStudents.length === 0 ? (
              <EmptyState icon={CheckCircle} title="All students above 75%" sub="Great attendance!" />
            ) : (
              <div className="space-y-2">
                {lowStudents.map(s => {
                  const pct = getStudentAttendancePercent(s.id);
                  return (
                    <div key={s.id} className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/10 rounded-xl border border-red-100 dark:border-red-900/30 hover:border-red-200 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                          <span className="text-red-600 text-xs font-bold">{s.name.charAt(0)}</span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-800 dark:text-white text-sm">{s.name}</p>
                          <p className="text-xs text-gray-500">{s.class}</p>
                        </div>
                      </div>
                      <Badge variant="danger">{pct}%</Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

// ─── MANAGE STUDENTS ──────────────────────────────────────────────────────────
const ManageStudents = () => {
  const [refresh, setRefresh] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", password: "123456", class: "CS-A", rollNo: "" });
  const [search, setSearch] = useState("");

  const students = getStudents().filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => { setEditUser(null); setForm({ name: "", email: "", password: "123456", class: "CS-A", rollNo: "" }); setShowModal(true); };
  const openEdit = (s) => { setEditUser(s); setForm({ name: s.name, email: s.email, password: s.password, class: s.class || "CS-A", rollNo: s.rollNo || "" }); setShowModal(true); };

  const handleSave = () => {
    if (!form.name || !form.email) return toast.error("Fill required fields");
    const users = get("users") || [];
    if (editUser) {
      set("users", users.map(u => u.id === editUser.id ? { ...u, ...form } : u));
      toast.success("Student updated!");
    } else {
      const exists = users.find(u => u.email === form.email);
      if (exists) return toast.error("Email already exists");
      set("users", [...users, { ...form, id: "u" + Date.now(), role: "student" }]);
      toast.success("Student added!");
    }
    setShowModal(false); setRefresh(r => r + 1);
  };

  const handleDelete = (id) => {
    set("users", (get("users") || []).filter(u => u.id !== id));
    toast.success("Student removed"); setRefresh(r => r + 1);
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Manage Students</h1>
          <p className="text-gray-500 text-sm">{students.length} students</p>
        </div>
        <div className="flex gap-2">
          <input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all" />
          <Btn variant="primary" onClick={openAdd}><Plus size={15} /> Add Student</Btn>
        </div>
      </div>

      <Card>
        <Table headers={["Student", "Email", "Class", "Roll No", "Attendance", "Actions"]}
          empty={students.length === 0 && <div className="p-4"><EmptyState icon={GraduationCap} title="No students" /></div>}>
          {students.map((s, i) => {
            const pct = getStudentAttendancePercent(s.id);
            return (
              <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors duration-150 animate-fadeIn" style={{ animationDelay: `${i * 30}ms` }}>
                <Td>
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-purple-600 dark:text-purple-400 text-xs font-bold">{s.name.charAt(0)}</span>
                    </div>
                    <span className="font-medium text-gray-800 dark:text-white">{s.name}</span>
                  </div>
                </Td>
                <Td className="text-gray-500">{s.email}</Td>
                <Td><Badge variant="purple">{s.class || "N/A"}</Badge></Td>
                <Td className="text-gray-500">{s.rollNo || "—"}</Td>
                <Td>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-200 dark:bg-gray-600 rounded-full h-1.5 max-w-[60px]">
                      <div className={`h-1.5 rounded-full ${getAttendanceBg(pct)} transition-all duration-500`} style={{ width: `${pct}%` }} />
                    </div>
                    <span className={`text-xs font-semibold ${getAttendanceColor(pct)}`}>{pct}%</span>
                  </div>
                </Td>
                <Td>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(s)} className="p-1.5 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg text-blue-500 transition-colors"><Edit size={14} /></button>
                    <button onClick={() => handleDelete(s.id)} className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-red-500 transition-colors"><Trash2 size={14} /></button>
                  </div>
                </Td>
              </tr>
            );
          })}
        </Table>
      </Card>

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editUser ? "Edit Student" : "Add Student"}>
        <div className="space-y-4">
          <Input label="Full Name *" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Ali Hassan" />
          <Input label="Email *" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="ali@school.com" />
          <Input label="Password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} placeholder="123456" />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Class" value={form.class} onChange={e => setForm(p => ({ ...p, class: e.target.value }))}>
              {["CS-A","CS-B","CS-C","CS-D"].map(c => <option key={c}>{c}</option>)}
            </Select>
            <Input label="Roll No" value={form.rollNo} onChange={e => setForm(p => ({ ...p, rollNo: e.target.value }))} placeholder="CS-001" />
          </div>
          <div className="flex gap-2 justify-end pt-2">
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn variant="primary" onClick={handleSave}>{editUser ? "Update" : "Add"} Student</Btn>
          </div>
        </div>
      </Modal>
    </div>
  );
};

// ─── MANAGE TEACHERS ──────────────────────────────────────────────────────────
const ManageTeachers = () => {
  const [refresh, setRefresh] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "123456", subject: "" });

  const teachers = getTeachers();

  const handleAdd = () => {
    if (!form.name || !form.email || !form.subject) return toast.error("Fill all fields");
    const users = get("users") || [];
    if (users.find(u => u.email === form.email)) return toast.error("Email already exists");
    set("users", [...users, { ...form, id: "u" + Date.now(), role: "teacher" }]);
    toast.success("Teacher added!"); setShowModal(false); setForm({ name: "", email: "", password: "123456", subject: "" }); setRefresh(r => r + 1);
  };

  const handleDelete = (id) => {
    set("users", (get("users") || []).filter(u => u.id !== id));
    toast.success("Teacher removed"); setRefresh(r => r + 1);
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Manage Teachers</h1>
          <p className="text-gray-500 text-sm">{teachers.length} faculty members</p>
        </div>
        <Btn variant="primary" onClick={() => setShowModal(true)}><Plus size={15} /> Add Teacher</Btn>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {teachers.map((t, i) => (
          <Card key={t.id} delay={i * 50}>
            <div className="p-5">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center">
                  <span className="text-blue-600 dark:text-blue-400 font-bold text-lg">{t.name.charAt(0)}</span>
                </div>
                <button onClick={() => handleDelete(t.id)} className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-red-400 hover:text-red-600 transition-colors">
                  <Trash2 size={15} />
                </button>
              </div>
              <h4 className="font-semibold text-gray-800 dark:text-white">{t.name}</h4>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">{t.email}</p>
              <Badge variant="purple" className="mt-3">{t.subject || "No subject"}</Badge>
            </div>
          </Card>
        ))}
        {teachers.length === 0 && <div className="col-span-3"><Card><div className="p-4"><EmptyState icon={Users} title="No teachers yet" /></div></Card></div>}
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Add Teacher">
        <div className="space-y-4">
          <Input label="Full Name" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Dr. Imran Shah" />
          <Input label="Email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="imran@school.com" />
          <Input label="Password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} />
          <Input label="Subject" value={form.subject} onChange={e => setForm(p => ({ ...p, subject: e.target.value }))} placeholder="Mathematics" />
          <div className="flex gap-2 justify-end pt-2">
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn variant="primary" onClick={handleAdd}>Add Teacher</Btn>
          </div>
        </div>
      </Modal>
    </div>
  );
};

// ─── LEAVE REQUESTS ───────────────────────────────────────────────────────────
const AdminLeaves = () => {
  const [filter, setFilter] = useState("all");
  const [, forceUpdate] = useState(0);

  let leaves = getLeaveRequests();
  if (filter !== "all") leaves = leaves.filter(l => l.status === filter);

  const handleAction = (leaveId, action) => {
    const all = getLeaveRequests();
    const leave = all.find(l => l.id === leaveId);
    if (!leave) return;

    const updated = all.map(l => l.id === leaveId ? { ...l, status: action } : l);
    saveLeaveRequests(updated);

    // Notify student
    addNotification({
      recipientId: leave.studentId,
      type: action === "approved" ? "leave_approved" : "leave_rejected",
      title: `Leave Request ${action === "approved" ? "Approved" : "Rejected"}`,
      message: `Your ${leave.leaveType} leave request has been ${action} by admin.`,
      relatedId: leaveId,
      status: action,
      fromId: "admin",
    });

    // If approved, notify teachers
    if (action === "approved") {
      getTeachers().forEach(t => {
        const users = getUsers();
        const student = users.find(u => u.id === leave.studentId);
        addNotification({
          recipientId: t.id,
          type: "leave_approved",
          title: "Leave Request Approved",
          message: `Admin approved ${student?.name || "a student"}'s leave (${leave.leaveType}) from ${formatDate(leave.fromDate)} to ${formatDate(leave.toDate)}.`,
          relatedId: leaveId,
          status: action,
        });
      });
    }

    toast.success(`Leave ${action}!`);
    forceUpdate(n => n + 1);
  };

  const users = getUsers();

  return (
    <div className="space-y-5 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Leave Requests</h1>
          <p className="text-gray-500 text-sm">{getLeaveRequests().filter(l => l.status === "pending").length} pending</p>
        </div>
        <div className="flex gap-2">
          {["all","pending","approved","rejected"].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 capitalize
                ${filter === f ? "bg-purple-600 text-white" : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-purple-300"}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {leaves.length === 0 ? (
        <Card><div className="p-4"><EmptyState icon={FileText} title="No leave requests" /></div></Card>
      ) : (
        <div className="space-y-3">
          {leaves.map((l, i) => {
            const student = users.find(u => u.id === l.studentId);
            return (
              <Card key={l.id} delay={i * 40}>
                <div className="p-5">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
                        <span className="text-purple-600 font-bold text-sm">{student?.name?.charAt(0) || "?"}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800 dark:text-white">{student?.name || "Unknown"}</p>
                        <p className="text-sm text-gray-500 mt-0.5">{l.leaveType} leave · {formatDate(l.fromDate)} → {formatDate(l.toDate)}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{l.reason}</p>
                        {l.fileName && (
                          <p className="text-xs text-blue-500 mt-1 flex items-center gap-1">
                            📎 {l.fileName}
                          </p>
                        )}
                        <p className="text-xs text-gray-400 mt-1">{timeAgo(l.createdAt)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Badge variant={l.status}>{l.status}</Badge>
                      {l.status === "pending" && (
                        <>
                          <Btn variant="success" size="sm" onClick={() => handleAction(l.id, "approved")}>
                            <CheckCircle size={13} /> Approve
                          </Btn>
                          <Btn variant="danger" size="sm" onClick={() => handleAction(l.id, "rejected")}>
                            <XCircle size={13} /> Reject
                          </Btn>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ─── REPORTS ──────────────────────────────────────────────────────────────────
const Reports = () => {
  const students = getStudents();
  const attendance = getAttendance();

  const data = students.map(s => ({
    name: s.name.split(" ")[0],
    attendance: getStudentAttendancePercent(s.id),
    class: s.class || "N/A",
  }));

  return (
    <div className="space-y-5 animate-fadeIn">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Attendance Reports</h1>
        <p className="text-gray-500 text-sm">Comprehensive attendance analytics</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card><div className="p-5 text-center"><p className="text-3xl font-bold text-purple-600">{attendance.length}</p><p className="text-gray-500 text-sm mt-1">Total Records</p></div></Card>
        <Card><div className="p-5 text-center"><p className="text-3xl font-bold text-emerald-600">{attendance.filter(a => a.status === "present").length}</p><p className="text-gray-500 text-sm mt-1">Present Days</p></div></Card>
        <Card><div className="p-5 text-center"><p className="text-3xl font-bold text-red-600">{attendance.filter(a => a.status === "absent").length}</p><p className="text-gray-500 text-sm mt-1">Absent Days</p></div></Card>
      </div>

      <Card>
        <div className="p-5">
          <h3 className="font-semibold text-gray-800 dark:text-white mb-4">Student-wise Attendance</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => [`${v}%`, "Attendance"]} />
              <Bar dataKey="attendance" radius={[6,6,0,0]}>
                {data.map((d, i) => <Cell key={i} fill={d.attendance >= 75 ? "#10b981" : d.attendance >= 60 ? "#f59e0b" : "#ef4444"} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <Table headers={["Student", "Class", "Attendance", "Status"]}>
          {data.map((d, i) => (
            <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
              <Td className="font-medium text-gray-800 dark:text-white">{d.name}</Td>
              <Td><Badge variant="purple">{d.class}</Badge></Td>
              <Td>
                <div className="flex items-center gap-2">
                  <div className="w-20 bg-gray-200 dark:bg-gray-600 rounded-full h-1.5">
                    <div className={`h-1.5 rounded-full ${getAttendanceBg(d.attendance)}`} style={{ width: `${d.attendance}%` }} />
                  </div>
                  <span className={`text-xs font-semibold ${getAttendanceColor(d.attendance)}`}>{d.attendance}%</span>
                </div>
              </Td>
              <Td><Badge variant={d.attendance >= 75 ? "success" : d.attendance >= 60 ? "warning" : "danger"}>{d.attendance >= 75 ? "Good" : d.attendance >= 60 ? "Warning" : "Critical"}</Badge></Td>
            </tr>
          ))}
        </Table>
      </Card>
    </div>
  );
};

// ─── ADMIN DASHBOARD ROOT ─────────────────────────────────────────────────────
const AdminDashboard = () => (
  <DashboardLayout>
    <Routes>
      <Route index element={<Overview />} />
      <Route path="students" element={<ManageStudents />} />
      <Route path="teachers" element={<ManageTeachers />} />
      <Route path="leaves" element={<AdminLeaves />} />
      <Route path="reports" element={<Reports />} />
      <Route path="notifications" element={<NotificationsPage />} />
    </Routes>
  </DashboardLayout>
);

export default AdminDashboard;