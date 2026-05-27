// client/src/components/AdminRoute.jsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminRoute = () => {
    const { isAdmin, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-[#0a0a0a]">
                <div className="animate-spin text-primary">Cargando...</div>
            </div>
        );
    }

    // Usamos el estado del Context que es validado por el servidor
    return isAdmin ? <Outlet /> : <Navigate to="/admin" replace />;
};

export default AdminRoute;
