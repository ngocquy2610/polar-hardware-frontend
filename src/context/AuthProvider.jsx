import { useEffect, useMemo, useState } from "react";
import { AuthContext } from "./authContext";
import {
  getCurrentUser,
  registerUser,
  signIn,
  signOut,
} from "../services/auth";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    getCurrentUser({ signal: controller.signal })
      .then((response) => setUser(response?.user || null))
      .catch((error) => {
        if (error.name !== "AbortError") setUser(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, []);

  async function login(credentials) {
    const response = await signIn(credentials);
    setUser(response.user);
    return response.user;
  }

  async function register(userAttributes) {
    const response = await registerUser(userAttributes);
    setUser(response.user);
    return response.user;
  }

  async function logout() {
    await signOut();
    setUser(null);
  }

  const value = useMemo(
    () => ({ user, isLoading, login, register, logout }),
    [user, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}