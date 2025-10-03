// src/components/Home.js
import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

const Home = () => {
    return (
        <div className="home-wrapper">
            <div className="home-content">
                {/* Logo */}
                <div className="logo-placeholder">
                    <div className="logo-text">LUCT</div>
                </div>

                {/* Main Heading */}
                <h1 className="home-title">Lecture Monitoring & Reporting System</h1>
                <p className="home-subtitle">Faculty of Information Communication Technology</p>

                {/* System Overview */}
                <div className="system-overview">
                    <p>
                        This web application enables real-time monitoring, reporting, and feedback for academic activities 
                        across the Faculty of ICT at Lerotholi Polytechnic (LUCT). 
                        All users must register and log in to access their role-specific dashboard.
                    </p>
                </div>

                {/* Role Descriptions */}
                <div className="roles-section">
                    <h2 className="section-title">Modules</h2>

                    <div className="role-cards">
                        {/* Student */}
                        <Link to="/login" className="role-card-link">
                            <div className="role-card">
                                <h3>Student</h3>
                            </div>
                        </Link>

                        {/* Lecturer */}
                        <Link to="/login" className="role-card-link">
                            <div className="role-card">
                                <h3>Lecturer</h3>
                            </div>
                        </Link>

                        {/* Principal Lecturer (PRL) */}
                        <Link to="/login" className="role-card-link">
                            <div className="role-card">
                                <h3>Principal Lecturer (PRL)</h3>
                            </div>
                        </Link>

                        {/* Program Leader (PL) */}
                        <Link to="/login" className="role-card-link">
                            <div className="role-card">
                                <h3>Program Leader (PL)</h3>
                            </div>
                        </Link>
                    </div>
                </div>

                {/* Call to Action */}
                <div className="home-actions">
                    <Link to="/login" className="btn btn-login">Login</Link>
                    <Link to="/register" className="btn btn-register">Register</Link>
                </div>
            </div>
        </div>
    );
};

export default Home;