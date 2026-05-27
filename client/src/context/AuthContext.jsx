// client/src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [isPresident, setIsPresident] = useState(false);
    const [loading, setLoading] = useState(true);

    const checkStatus = async () => {
        try {
            const data = await authService.checkAuth();
            if (data.authenticated) {
                setUser({ 
                    id: data.user_id, 
                    username: data.username, 
                    role: data.role,
                    id_equipo: data.id_equipo 
                });
                setIsAdmin(data.role === 'admin');
                setIsPresident(data.role === 'president');
            } else {
                setUser(null);
                setIsAdmin(false);
                setIsPresident(false);
            }
        } catch (error) {
            setUser(null);
            setIsAdmin(false);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        checkStatus();
    }, []);

    const login = async (username, password) => {
        const data = await authService.login(username, password);
        if (data.success) {
            await checkStatus();
        }
        return data;
    };

    const googleLogin = async (payload) => {
        const data = await authService.googleLogin(payload);
        if (data.success) {
            await checkStatus();
        }
        return data;
    };

    const logout = async () => {
        await authService.logout();
        setUser(null);
        setIsAdmin(false);
        setIsPresident(false);
    };

    return (
        <AuthContext.Provider value={{ user, isAdmin, isPresident, loading, login, googleLogin, logout, checkAuth: checkStatus }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
