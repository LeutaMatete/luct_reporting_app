// src/components/Dashboard.js
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import StudentDashboard from './dashboards/StudentDashboard';
import LecturerDashboard from './dashboards/LecturerDashboard';
import PRLDashboard from './dashboards/PRlDashboard';
import PLDashboard from './dashboards/PLDashboard';

const Dashboard = () => {
    const { user } = useAuth();

    // If user is not authenticated, redirect to login
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Determine default dashboard based on role
    const getDefaultDashboard = () => {
        switch (user.role) {
            case 'student':
                return <StudentDashboard />;
            case 'lecturer':
                return <LecturerDashboard />;
            case 'pRL':
                return <PRLDashboard />;
            case 'pL':
                return <PLDashboard />;
            default:
                return <Navigate to="/login" replace />;
        }
    };

    return (
        <Routes>
            {/* Role-specific routes */}
            <Route path="/student/dashboard" element={<StudentDashboard />} />
            <Route path="/lecturer/dashboard" element={<LecturerDashboard />} />
            <Route path="/prl/dashboard" element={<PRLDashboard />} />
            <Route path="/pl/dashboard" element={<PLDashboard />} />

            {/* Default route: redirect to user's dashboard */}
            <Route path="/" element={getDefaultDashboard()} />

            {/* Catch-all: redirect to home dashboard */}
            <Route path="*" element={getDefaultDashboard()} />
        </Routes>
    );
};

export default Dashboard;