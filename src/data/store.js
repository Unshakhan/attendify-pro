// ─── HELPERS ────────────────────────────────────────────────────────────────
export const get = (key) => { try { const d = localStorage.getItem(key); return d ? JSON.parse(d) : null; } catch { return null; } };
export const set = (key, val) => localStorage.setItem(key, JSON.stringify(val));

// ─── SEED DEFAULT DATA ───────────────────────────────────────────────────────
export const seedData = () => {
  if (get("seeded")) return;

  const users = [
    { id: "u1", name: "Admin User", email: "admin@school.com", password: "123456", role: "admin" },
    { id: "u2", name: "Dr. Imran Shah", email: "imran@school.com", password: "123456", role: "teacher", subject: "Mathematics" },
    { id: "u3", name: "Prof. Ayesha Noor", email: "ayesha@school.com", password: "123456", role: "teacher", subject: "Physics" },
    { id: "u4", name: "Ali Hassan", email: "ali@school.com", password: "123456", role: "student", class: "CS-A", rollNo: "CS-001" },
    { id: "u5", name: "Sara Khan", email: "sara@school.com", password: "123456", role: "student", class: "CS-B", rollNo: "CS-002" },
    { id: "u6", name: "Zara Hussain", email: "zara@school.com", password: "123456", role: "student", class: "CS-A", rollNo: "CS-003" },
    { id: "u7", name: "Fatima Malik", email: "fatima@school.com", password: "123456", role: "student", class: "CS-C", rollNo: "CS-004" },
    { id: "u8", name: "Ahmed Raza", email: "ahmed@school.com", password: "123456", role: "student", class: "CS-B", rollNo: "CS-005" },
  ];

  const attendanceRecords = [
    { id: "a1", studentId: "u4", teacherId: "u2", subject: "Mathematics", date: "2025-01-10", status: "present" },
    { id: "a2", studentId: "u4", teacherId: "u2", subject: "Mathematics", date: "2025-01-11", status: "present" },
    { id: "a3", studentId: "u4", teacherId: "u2", subject: "Mathematics", date: "2025-01-12", status: "absent" },
    { id: "a4", studentId: "u5", teacherId: "u2", subject: "Mathematics", date: "2025-01-10", status: "absent" },
    { id: "a5", studentId: "u5", teacherId: "u2", subject: "Mathematics", date: "2025-01-11", status: "absent" },
    { id: "a6", studentId: "u6", teacherId: "u2", subject: "Mathematics", date: "2025-01-10", status: "absent" },
    { id: "a7", studentId: "u6", teacherId: "u2", subject: "Mathematics", date: "2025-01-11", status: "absent" },
    { id: "a8", studentId: "u6", teacherId: "u2", subject: "Mathematics", date: "2025-01-12", status: "absent" },
    { id: "a9", studentId: "u7", teacherId: "u3", subject: "Physics", date: "2025-01-10", status: "present" },
    { id: "a10", studentId: "u8", teacherId: "u3", subject: "Physics", date: "2025-01-10", status: "present" },
  ];

  const timetables = [
    { id: "t1", teacherId: "u2", title: "CS-A Mathematics Schedule", type: "class", entries: [
      { day: "Monday", time: "9:00 AM", subject: "Mathematics", room: "R-101", duration: "1hr" },
      { day: "Wednesday", time: "9:00 AM", subject: "Mathematics", room: "R-101", duration: "1hr" },
      { day: "Friday", time: "11:00 AM", subject: "Mathematics", room: "R-101", duration: "1hr" },
    ], targetClass: "CS-A", createdAt: new Date().toISOString() },
    { id: "t2", teacherId: "u3", title: "Physics Exam Schedule", type: "exam", entries: [
      { day: "Thursday", time: "2:00 PM", subject: "Physics Mid-Term", room: "Hall-A", duration: "2hr" },
    ], targetClass: "CS-B", createdAt: new Date().toISOString() },
  ];

  set("users", users);
  set("attendance", attendanceRecords);
  set("timetables", timetables);
  set("notifications", []);
  set("leaveRequests", []);
  set("seeded", true);
};

// ─── USER HELPERS ─────────────────────────────────────────────────────────────
export const getUsers = () => get("users") || [];
export const getStudents = () => getUsers().filter(u => u.role === "student");
export const getTeachers = () => getUsers().filter(u => u.role === "teacher");
export const getUserById = (id) => getUsers().find(u => u.id === id);

// ─── ATTENDANCE HELPERS ───────────────────────────────────────────────────────
export const getAttendance = () => get("attendance") || [];
export const saveAttendance = (records) => set("attendance", records);

export const getStudentAttendancePercent = (studentId, subject = null) => {
  let records = getAttendance().filter(r => r.studentId === studentId);
  if (subject) records = records.filter(r => r.subject === subject);
  if (!records.length) return 100;
  const present = records.filter(r => r.status === "present").length;
  return Math.round((present / records.length) * 100);
};

export const getStudentAttendanceByMonth = (studentId) => {
  const records = getAttendance().filter(r => r.studentId === studentId);
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const grouped = {};
  records.forEach(r => {
    const d = new Date(r.date);
    const key = months[d.getMonth()];
    if (!grouped[key]) grouped[key] = { total: 0, present: 0 };
    grouped[key].total++;
    if (r.status === "present") grouped[key].present++;
  });
  return Object.entries(grouped).map(([month, v]) => ({
    month, attendance: v.total ? Math.round((v.present / v.total) * 100) : 0
  }));
};

// ─── NOTIFICATION HELPERS ─────────────────────────────────────────────────────
export const getNotifications = () => get("notifications") || [];
export const saveNotifications = (n) => set("notifications", n);

export const addNotification = (notif) => {
  const all = getNotifications();
  const newNotif = { id: "n" + Date.now(), ...notif, createdAt: new Date().toISOString(), read: false };
  set("notifications", [newNotif, ...all]);
  return newNotif;
};

export const markNotifRead = (notifId, userId) => {
  const all = getNotifications().map(n =>
    n.id === notifId && n.recipientId === userId ? { ...n, read: true } : n
  );
  set("notifications", all);
};

export const markAllRead = (userId) => {
  const all = getNotifications().map(n =>
    n.recipientId === userId ? { ...n, read: true } : n
  );
  set("notifications", all);
};

export const getUserNotifications = (userId) =>
  getNotifications().filter(n => n.recipientId === userId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

export const getUnreadCount = (userId) =>
  getUserNotifications(userId).filter(n => !n.read).length;

export const updateNotification = (notifId, updates) => {
  const all = getNotifications().map(n => n.id === notifId ? { ...n, ...updates } : n);
  set("notifications", all);
};

// ─── LEAVE REQUEST HELPERS ────────────────────────────────────────────────────
export const getLeaveRequests = () => get("leaveRequests") || [];
export const saveLeaveRequests = (r) => set("leaveRequests", r);

export const addLeaveRequest = (req) => {
  const all = getLeaveRequests();
  const newReq = { id: "l" + Date.now(), ...req, status: "pending", createdAt: new Date().toISOString() };
  set("leaveRequests", [newReq, ...all]);
  // Notify admin
  const admin = getUsers().find(u => u.role === "admin");
  if (admin) {
    addNotification({
      recipientId: admin.id,
      type: "leave_request",
      title: "New Leave Request",
      message: `${getUserById(req.studentId)?.name} submitted a leave request (${req.leaveType})`,
      relatedId: newReq.id,
      status: "pending",
      fromId: req.studentId,
    });
  }
  return newReq;
};

// ─── TIMETABLE HELPERS ────────────────────────────────────────────────────────
export const getTimetables = () => get("timetables") || [];
export const saveTimetables = (t) => set("timetables", t);