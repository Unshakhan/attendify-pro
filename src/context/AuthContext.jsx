import { createContext, useContext, useState } from "react";
import { get, set, getUsers } from "../data/store";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => get("currentUser"));

  const login = (email, password) => {
    const users = getUsers();
    const found = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (found) { setUser(found); set("currentUser", found); return { success: true, user: found }; }
    return { success: false, message: "Invalid email or password" };
  };

  const signup = (userData) => {
    const users = getUsers();
    if (users.find(u => u.email.toLowerCase() === userData.email.toLowerCase()))
      return { success: false, message: "Email already registered" };
    const newUser = { ...userData, id: "u" + Date.now() };
    set("users", [...users, newUser]);
    setUser(newUser); set("currentUser", newUser);
    return { success: true, user: newUser };
  };

  const logout = () => { setUser(null); localStorage.removeItem("currentUser"); };

  const refreshUser = () => {
    const users = getUsers();
    const updated = users.find(u => u.id === user?.id);
    if (updated) { setUser(updated); set("currentUser", updated); }
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);