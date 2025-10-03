// src/components/Footer.js
import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
    return (
        <footer className="luct-footer">
            <div className="footer-content">
                {/* Left: Brand & Info */}
                <div className="footer-section footer-brand">
                    <p className="footer-tagline">
                        Lecture Monitoring & Reporting System
                    </p>
                    <p className="footer-meta">
                        Faculty of Information Communication Technology<br />
                        Web Application Development<br/>
                        </p>
                </div>
            </div>
            <div className="footer-bottom">
                <p>
                   Designed by Leuta Matete
                </p>
            </div>
        </footer>
    );
};

export default Footer;