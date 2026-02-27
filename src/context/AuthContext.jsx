import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { api } from "../lib/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    // useRef to avoid stale closure in the axios interceptor
    const logoutRef = useRef(null);

    const logout = () => {
        localStorage.removeItem("token");
        setUser(null);
    };
    logoutRef.current = logout;

    // FIX: Add a global 401 response interceptor to auto-logout on expired token
    useEffect(() => {
        const interceptorId = api.interceptors.response.use(
            (response) => response,
            (error) => {
                if (error.response?.status === 401) {
                    // Don't auto-logout on the login/register endpoints themselves
                    const url = error.config?.url || "";
                    const isAuthEndpoint = url.includes("/auth/login") || url.includes("/auth/register");
                    if (!isAuthEndpoint) {
                        logoutRef.current?.();
                    }
                }
                return Promise.reject(error);
            }
        );

        return () => {
            api.interceptors.response.eject(interceptorId);
        };
    }, []);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            api.get("/auth/me")
                .then(res => {
                    setUser(res.data);
                })
                .catch(() => {
                    localStorage.removeItem("token");
                })
                .finally(() => {
                    setLoading(false);
                });
        } else {
            setLoading(false);
        }
    }, []);

    const login = async (username, password) => {
        const res = await api.post("/auth/login", { username, password });
        localStorage.setItem("token", res.data.access_token);
        const meRes = await api.get("/auth/me");
        setUser(meRes.data);
    };

    const register = async (username, email, password) => {
        const res = await api.post("/auth/register", { username, email, password });
        localStorage.setItem("token", res.data.access_token);
        const meRes = await api.get("/auth/me");
        setUser(meRes.data);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
