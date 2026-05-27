// client/src/components/PresidentRoute.jsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PresidentRoute = () => {
    const { isPresident, isAdmin, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-[#0a0a0a]">
                <div className="animate-spin text-primary">Cargando...</div>
            </div>
        );
    }

    // Allow both admins and presidents to see president sections
    return (isPresident || isAdmin) ? <Outlet /> : <Navigate to="/login" replace />;
};

export default PresidentRoute;
