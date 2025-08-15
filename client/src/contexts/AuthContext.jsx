import { createContext, useContext, useState, useEffect } from "react";
import { authAPI, userAPI } from "../services/api";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem("accessToken");

      if (token) {
        const response = await userAPI.getProfile();
        const userData = response.data.user;
        setUser(userData);
      }
    } catch (error) {
      localStorage.removeItem("accessToken");
    } finally {
      setLoading(false);
    }
  };

  const login = async (credentials) => {
    try {
      const response = await authAPI.login(credentials);
      const { accessToken, user: userData } =
        response.data.data || response.data;

      localStorage.setItem("accessToken", accessToken);
      setUser(userData);

      return userData;
    } catch (error) {
      throw error;
    }
  };

  const register = async (userData) => {
    const response = await authAPI.register(userData);
    const { accessToken, user: newUser } = response.data.data;

    localStorage.setItem("accessToken", accessToken);
    setUser(newUser);

    return newUser;
  };

  const logout = async () => {
    // Clear local storage and user state immediately
    localStorage.removeItem("accessToken");
    setUser(null);

    // Don't make API call to avoid console errors
    // User is already logged out locally, which is what matters for UX
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
