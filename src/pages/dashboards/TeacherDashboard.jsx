import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import DashboardLayout from "../../components/DashboardLayout";
import NotificationsPage from "../../components/NotificationsPage";
import { useAuth } from "../../context/AuthContext";
import { getStudents, getAttendance, saveAttendance, addNotification, getStudentAttendancePercent, getTimetables, saveTimetables, getLeaveRequests, getUsers, getUserById } from "../../data/store";
import { getAttendanceColor, getAttendanceBg, formatDate, timeAgo } from "../../utils/helpers";
import { CheckCircle, XCircle, AlertTriangle, Plus, Trash2, Calendar, Clock, BookOpen, FileText, Users, LayoutDashboard, Edit } from "lucide-react";
import { Card, StatCard, Badge, Btn, EmptyState, Modal, Input, Select, Table, Td } from "../../components/UI";
import toast from "react-hot-toast";

// ─── OVERVIEW ─────────────────────────────────────────────────────────────────
const TeacherOverview = () => {
  const { user } = useAuth();
  const students = getStudents();
  const lowStudents = students.filter(s => getStudentAttendancePercent(s.id) < 75);
  const todayRecords = getAttendance().filter(r => r.teacherId === user.id && r.date === new Date().toISOString().split("T")[0]);

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Teacher Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">Manage your classes and students</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="My Students" value={students.length} color="bg-purple-500" delay={0} />
        <StatCard icon={CheckCircle} label="Today Present" value={todayRecords.filter(r => r.status === "present").length} color="bg-emerald-500" delay={50} />
        <StatCard icon={XCircle} label="Today Absent" value={todayRecords.filter(r => r.status === "absent").length} color="bg-red-500" delay={100} />
        <StatCard icon={AlertTriangle} label="Low Attendance" value={lowStudents.length} color="bg-amber-500" delay={150} />
      </div>

      {lowStudents.length > 0 && (
        <Card>
          <div className="p-5">
            <h3 className="font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
              <AlertTriangle size={17} className="text-red-500" /> Students Needing Attention
            </h3>
            <div className="space-y-2">
              {lowStudents.map((s, i) => {
                const pct = getStudentAttendancePercent(s.id);
                return (
                  <div key={s.id} className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/10 rounded-xl hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors animate-fadeIn" style={{ animationDelay: `${i * 40}ms` }}>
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
          </div>
        </Card>
      )}
    </div>
  );
};

// ─── ATTENDANCE ───────────────────────────────────────────────────────────────
const AttendancePage = () => {
  const { user } = useAuth();
  const students = getStudents();
  const today = new Date().toISOString().split("T")[0];
  const subjects = ["Mathematics", "Physics", "Computer Science", "English", "Chemistry"];

  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedSubject, setSelectedSubject] = useState(user.subject || subjects[0]);
  const [attendance, setAttendance] = useState(() =>
    students.reduce((acc, s) => ({ ...acc, [s.id]: "present" }), {})
  );
  const [submitted, setSubmitted] = useState(false);
  const [notifStudent, setNotifStudent] = useState(null);
  const [notifMsg, setNotifMsg] = useState("");

  const toggle = (id) => {
    if (submitted) return;
    setAttendance(p => ({
      ...p,
      [id]: p[id] === "present" ? "absent" : p[id] === "absent" ? "leave" : "present"
    }));
  };

  const statusColor = (s) => ({
    present: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    absent: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    leave: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  })[s] || "";

  const statusIcon = (s) => s === "present" ? <CheckCircle size={14} /> : s === "absent" ? <XCircle size={14} /> : <Clock size={14} />;

  const handleSubmit = () => {
    const existingAll = getAttendance();
    const newRecords = students.map(s => ({
      id: "a" + Date.now() + s.id,
      studentId: s.id,
      teacherId: user.id,
      subject: selectedSubject,
      date: selectedDate,
      status: attendance[s.id] || "present",
    }));

    // Remove existing records for same date/subject/teacher and add new
    const filtered = existingAll.filter(r => !(r.teacherId === user.id && r.date === selectedDate && r.subject === selectedSubject));
    saveAttendance([...filtered, ...newRecords]);

    // Check low attendance and auto-notify
    students.forEach(s => {
      const pct = getStudentAttendancePercent(s.id);
      if (pct < 75) {
        addNotification({
          recipientId: s.id,
          type: "low_attendance",
          title: "Low Attendance Warning",
          message: `Your attendance in ${selectedSubject} is ${pct}%. Please improve to meet the 75% requirement.`,
          fromId: user.id,
        });
      }
    });

    setSubmitted(true);
    toast.success("Attendance submitted!");
  };

  const handleSendNotif = () => {
    if (!notifMsg.trim()) return toast.error("Write a message first");
    addNotification({
      recipientId: notifStudent.id,
      type: "attendance_warning",
      title: "Attendance Notice from Teacher",
      message: notifMsg,
      fromId: user.id,
      status: "pending",
    });
    toast.success(`Notification sent to ${notifStudent.name}!`);
    setNotifStudent(null);
    setNotifMsg("");
  };

  const presentCount = Object.values(attendance).filter(v => v === "present").length;
  const absentCount = Object.values(attendance).filter(v => v === "absent").length;

  return (
    <div className="space-y-5 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Mark Attendance</h1>
          <p className="text-gray-500 text-sm">{presentCount} present · {absentCount} absent</p>
        </div>
        {!submitted ? (
          <Btn variant="primary" onClick={handleSubmit}><CheckCircle size={15} /> Submit Attendance</Btn>
        ) : (
          <div className="flex gap-2">
            <Badge variant="success">✓ Submitted</Badge>
            <Btn variant="secondary" size="sm" onClick={() => setSubmitted(false)}>Edit</Btn>
          </div>
        )}
      </div>

      <Card>
        <div className="p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
            <Input label="Date" type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
            <Select label="Subject" value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
              {subjects.map(s => <option key={s}>{s}</option>)}
              {user.subject && !subjects.includes(user.subject) && <option>{user.subject}</option>}
            </Select>
          </div>

          <p className="text-xs text-gray-500 mb-3 font-medium">Click to cycle: Present → Absent → Leave</p>

          <Table headers={["Student", "Class", "Total %", "Today", "Action"]}>
            {students.map((s, i) => {
              const pct = getStudentAttendancePercent(s.id);
              const status = attendance[s.id] || "present";
              return (
                <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors animate-fadeIn" style={{ animationDelay: `${i * 30}ms` }}>
                  <Td>
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center">
                        <span className="text-purple-600 text-xs font-bold">{s.name.charAt(0)}</span>
                      </div>
                      <span className="font-medium text-gray-800 dark:text-white text-sm">{s.name}</span>
                    </div>
                  </Td>
                  <Td><Badge variant="purple">{s.class || "N/A"}</Badge></Td>
                  <Td>
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-gray-200 dark:bg-gray-600 rounded-full h-1.5">
                        <div className={`h-1.5 rounded-full ${getAttendanceBg(pct)}`} style={{ width: `${pct}%` }} />
                      </div>
                      <span className={`text-xs font-semibold ${getAttendanceColor(pct)}`}>{pct}%</span>
                    </div>
                  </Td>
                  <Td>
                    <button
                      onClick={() => toggle(s.id)}
                      disabled={submitted}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 active:scale-95 disabled:opacity-60 ${statusColor(status)}`}
                    >
                      {statusIcon(status)} {status.charAt(0).toUpperCase() + status.slice(1)}
                    </button>
                  </Td>
                  <Td>
                    <Btn variant="ghost" size="sm" onClick={() => { setNotifStudent(s); setNotifMsg(`Your attendance is ${pct}%. Please improve attendance.`); }}>
                      <Bell size={13} /> Notify
                    </Btn>
                  </Td>
                </tr>
              );
            })}
          </Table>
        </div>
      </Card>

      <Modal open={!!notifStudent} onClose={() => setNotifStudent(null)} title={`Notify ${notifStudent?.name}`}>
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">Send a notification to this student's dashboard.</p>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Message</label>
            <textarea rows={4} value={notifMsg} onChange={e => setNotifMsg(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all resize-none" />
          </div>
          <div className="flex gap-2 justify-end">
            <Btn variant="secondary" onClick={() => setNotifStudent(null)}>Cancel</Btn>
            <Btn variant="primary" onClick={handleSendNotif}>Send Notification</Btn>
          </div>
        </div>
      </Modal>
    </div>
  );
};

// ─── TIMETABLE ────────────────────────────────────────────────────────────────
const TimetablePage = () => {
  const { user } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [, forceUpdate] = useState(0);
  const [form, setForm] = useState({
    title: "", type: "class", targetClass: "CS-A",
    entries: [{ day: "Monday", time: "9:00 AM", subject: "", room: "", duration: "1hr" }],
  });

  const myTimetables = getTimetables().filter(t => t.teacherId === user.id);
  const days = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  const types = ["class","exam","paper","lab","extra"];

  const addEntry = () => setForm(p => ({ ...p, entries: [...p.entries, { day: "Monday", time: "", subject: "", room: "", duration: "1hr" }] }));
  const updateEntry = (i, k, v) => setForm(p => { const e = [...p.entries]; e[i] = { ...e[i], [k]: v }; return { ...p, entries: e }; });
  const removeEntry = (i) => setForm(p => ({ ...p, entries: p.entries.filter((_, idx) => idx !== i) }));

  const handleSave = () => {
    if (!form.title) return toast.error("Add a title");
    const all = getTimetables();
    const newTt = { ...form, id: "t" + Date.now(), teacherId: user.id, createdAt: new Date().toISOString() };
    saveTimetables([...all, newTt]);

    // Notify students of target class
    getStudents().filter(s => s.class === form.targetClass).forEach(s => {
      addNotification({
        recipientId: s.id,
        type: "timetable",
        title: `New ${form.type.charAt(0).toUpperCase() + form.type.slice(1)} Timetable`,
        message: `${user.name} shared a new timetable: "${form.title}" for class ${form.targetClass}.`,
        fromId: user.id,
      });
    });

    toast.success("Timetable saved & students notified!");
    setShowModal(false);
    setForm({ title: "", type: "class", targetClass: "CS-A", entries: [{ day: "Monday", time: "9:00 AM", subject: "", room: "", duration: "1hr" }] });
    forceUpdate(n => n + 1);
  };

  const handleDelete = (id) => {
    saveTimetables(getTimetables().filter(t => t.id !== id));
    forceUpdate(n => n + 1);
    toast.success("Deleted");
  };

  const typeColor = { class: "info", exam: "danger", paper: "warning", lab: "purple", extra: "default" };

  return (
    <div className="space-y-5 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Timetable</h1>
          <p className="text-gray-500 text-sm">Share schedules with students</p>
        </div>
        <Btn variant="primary" onClick={() => setShowModal(true)}><Plus size={15} /> Create Timetable</Btn>
      </div>

      {myTimetables.length === 0 ? (
        <Card><div className="p-4"><EmptyState icon={Calendar} title="No timetables yet" sub="Create your first timetable" /></div></Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {myTimetables.map((tt, i) => (
            <Card key={tt.id} delay={i * 50}>
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant={typeColor[tt.type] || "default"}>{tt.type}</Badge>
                      <Badge variant="purple">Class {tt.targetClass}</Badge>
                    </div>
                    <h4 className="font-semibold text-gray-800 dark:text-white">{tt.title}</h4>
                    <p className="text-xs text-gray-400 mt-0.5">{timeAgo(tt.createdAt)}</p>
                  </div>
                  <button onClick={() => handleDelete(tt.id)} className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-red-400 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="space-y-1.5 mt-3">
                  {tt.entries.map((e, j) => (
                    <div key={j} className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-700/50 rounded-xl text-sm">
                      <span className="text-xs font-medium text-purple-600 dark:text-purple-400 w-20 flex-shrink-0">{e.day}</span>
                      <span className="text-gray-500 text-xs flex-shrink-0">{e.time}</span>
                      <span className="font-medium text-gray-800 dark:text-white flex-1 truncate">{e.subject}</span>
                      <span className="text-gray-400 text-xs">{e.room}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Create Timetable" size="lg">
        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input label="Title" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="CS-A Maths Schedule" className="sm:col-span-1" />
            <Select label="Type" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
              {types.map(t => <option key={t}>{t}</option>)}
            </Select>
            <Select label="Target Class" value={form.targetClass} onChange={e => setForm(p => ({ ...p, targetClass: e.target.value }))}>
              {["CS-A","CS-B","CS-C","CS-D"].map(c => <option key={c}>{c}</option>)}
            </Select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Schedule Entries</label>
              <Btn variant="outline" size="sm" onClick={addEntry}><Plus size={13} /> Add Row</Btn>
            </div>
            <div className="space-y-2">
              {form.entries.map((entry, i) => (
                <div key={i} className="grid grid-cols-5 gap-2 items-end animate-fadeIn">
                  <Select label={i === 0 ? "Day" : ""} value={entry.day} onChange={e => updateEntry(i, "day", e.target.value)}>
                    {days.map(d => <option key={d}>{d}</option>)}
                  </Select>
                  <Input label={i === 0 ? "Time" : ""} value={entry.time} onChange={e => updateEntry(i, "time", e.target.value)} placeholder="9:00 AM" />
                  <Input label={i === 0 ? "Subject" : ""} value={entry.subject} onChange={e => updateEntry(i, "subject", e.target.value)} placeholder="Mathematics" />
                  <Input label={i === 0 ? "Room" : ""} value={entry.room} onChange={e => updateEntry(i, "room", e.target.value)} placeholder="R-101" />
                  <button onClick={() => removeEntry(i)} className="mb-0 p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl text-red-400 transition-colors h-10">
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="flex gap-2 justify-end pt-4 border-t border-gray-100 dark:border-gray-700 mt-4">
          <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
          <Btn variant="primary" onClick={handleSave}>Save & Notify Students</Btn>
        </div>
      </Modal>
    </div>
  );
};

// ─── TEACHER LEAVE REQUESTS ───────────────────────────────────────────────────
const TeacherLeaves = () => {
  const leaves = getLeaveRequests();
  const users = getUsers();

  return (
    <div className="space-y-5 animate-fadeIn">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Student Leave Requests</h1>
        <p className="text-gray-500 text-sm">View approved leaves to mark attendance correctly</p>
      </div>

      {leaves.length === 0 ? (
        <Card><div className="p-4"><EmptyState icon={FileText} title="No leave requests" /></div></Card>
      ) : (
        <div className="space-y-3">
          {leaves.map((l, i) => {
            const student = users.find(u => u.id === l.studentId);
            return (
              <Card key={l.id} delay={i * 40}>
                <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                      <span className="text-purple-600 font-bold text-sm">{student?.name?.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800 dark:text-white text-sm">{student?.name}</p>
                      <p className="text-xs text-gray-500">{l.leaveType} · {formatDate(l.fromDate)} → {formatDate(l.toDate)}</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">{l.reason}</p>
                    </div>
                  </div>
                  <Badge variant={l.status}>{l.status}</Badge>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ─── ROOT ─────────────────────────────────────────────────────────────────────
const TeacherDashboard = () => (
  <DashboardLayout>
    <Routes>
      <Route index element={<TeacherOverview />} />
      <Route path="attendance" element={<AttendancePage />} />
      <Route path="timetable" element={<TimetablePage />} />
      <Route path="leaves" element={<TeacherLeaves />} />
      <Route path="notifications" element={<NotificationsPage />} />
    </Routes>
  </DashboardLayout>
);

export default TeacherDashboard;

// Bell import was missing
function Bell(props) { return <svg xmlns="http://www.w3.org/2000/svg" width={props.size||24} height={props.size||24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={props.className}><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>; }