// src/components/DashboardLayout.js
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const DashboardLayout = ({ children }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout(navigate);
    };

    return (
        <div>
            {/* Top Navbar */}
            <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
                <div className="container-fluid">
                    <span className="navbar-brand">LUCT Reporting System</span>
                    <div className="d-flex align-items-center">
                        <span className="text-white me-3">
                            Welcome, {user?.full_name} ({user?.role})
                        </span>
                        <button
                            className="btn btn-outline-light"
                            onClick={handleLogout}
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </nav>

            {/* Page Content */}
            <main className="container-fluid py-4">
                {children}
            </main>
        </div>
    );
};

export default DashboardLayout;