import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Utilização de Hooks: 2v
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("reastaurant_user");
    return saved ? JSON.parse(saved) : null;
  });

  function login(userData) {
    setUser(userData);
    localStorage.setItem("reastaurant_user", JSON.stringify(userData));
  }

  function logout() {
    setUser(null);
    localStorage.removeItem("reastaurant_user");
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: Boolean(user) }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}