import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { validateEmail, validatePassword } from "../utils/helpers";
import { GraduationCap, Eye, EyeOff, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import { Input, Btn } from "../components/UI";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const update = (k, v) => { setForm(p => ({ ...p, [k]: v })); setErrors(p => ({ ...p, [k]: "" })); };

  const validate = () => {
    const e = {};
    if (!form.email) e.email = "Email is required";
    else if (!validateEmail(form.email)) e.email = "Invalid email format";
    if (!form.password) e.password = "Password is required";
    else if (!validatePassword(form.password)) e.password = "Min 6 characters";
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) return setErrors(e);
    setLoading(true);
    await new Promise(r => setTimeout(r, 700));
    const res = login(form.email, form.password);
    setLoading(false);
    if (res.success) { toast.success(`Welcome back, ${res.user.name.split(" ")[0]}!`); navigate(`/${res.user.role}`); }
    else toast.error(res.message);
  };

  const demoAccounts = [
    { label: "Admin", email: "admin@school.com" },
    { label: "Teacher", email: "imran@school.com" },
    { label: "Student", email: "ali@school.com" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 flex items-center justify-center p-4">
      {/* Decorative blobs */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-purple-200/30 dark:bg-purple-900/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-200/30 dark:bg-indigo-900/20 rounded-full blur-3xl translate-x-1/2 translate-y-1/2 pointer-events-none" />

      <div className="w-full max-w-md relative animate-slideUp">
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/60 dark:border-gray-700/60 p-8">
          {/* Header */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-700 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-purple-200 dark:shadow-purple-900/50">
              <GraduationCap size={30} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Attendify Pro</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Smart Attendance & Scheduling</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Email" type="text" placeholder="you@example.com" value={form.email}
              onChange={e => update("email", e.target.value)} error={errors.email} />

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Password</label>
              <div className="relative">
                <input type={showPass ? "text" : "password"} placeholder="••••••" value={form.password}
                  onChange={e => update("password", e.target.value)}
                  className={`w-full px-4 py-2.5 pr-12 rounded-xl border ${errors.password ? "border-red-400 bg-red-50 dark:bg-red-900/10" : "border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800"}
                    text-gray-800 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 text-sm`}
                />
                <button type="button" onClick={() => setShowPass(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">⚠ {errors.password}</p>}
            </div>

            <Btn type="submit" variant="primary" size="lg" loading={loading} className="w-full mt-2">
              {!loading && "Sign In"}
            </Btn>
          </form>

          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-5">
            Don't have an account?{" "}
            <Link to="/signup" className="text-purple-600 font-semibold hover:underline">Sign Up</Link>
          </p>

          {/* Demo accounts */}
          <div className="mt-6 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-2xl border border-purple-100 dark:border-purple-800">
            <p className="text-xs font-semibold text-purple-700 dark:text-purple-300 mb-3 flex items-center gap-1.5">
              <Sparkles size={13} /> Demo Accounts (password: 123456)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {demoAccounts.map(d => (
                <button key={d.label}
                  onClick={() => setForm({ email: d.email, password: "123456" })}
                  className="text-xs py-1.5 px-2 bg-white dark:bg-gray-800 text-purple-600 dark:text-purple-400 rounded-lg border border-purple-200 dark:border-purple-700 hover:bg-purple-50 dark:hover:bg-purple-900/30 transition-colors font-medium">
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;