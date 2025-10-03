// src/components/dashboards/LecturerDashboard.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import LecturerReportForm from '../forms/LecturerReportForm';
import { useAuth } from '../../contexts/AuthContext';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import DashboardLayout from '../DashboardLayout';
import './LecturerDashboard.css';

const LecturerDashboard = () => {
    const { user } = useAuth();
    const [reports, setReports] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchReports = async () => {
        try {
            const res = await axios.get(`/api/reports/lecturer/${user.id}`);
            setReports(res.data);
        } catch (err) {
            alert('Failed to load reports');
        }
    };

   useEffect(() => {
    let isMounted = true;
    const loadData = async () => {
        const data = await axios.get(`/api/reports/lecturer/${user.id}`).then(res => res.data);
        if (isMounted) setReports(data);
    };
    loadData();
    return () => { isMounted = false; }; // ✅ Cleanup
}, [user.id]);

    const handleReportSubmit = () => {
        fetchReports();
    };

    const filteredReports = reports.filter(report =>
        report.course_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.course_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.topic_taught.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const exportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(filteredReports.map(r => ({
            'Date': r.date_of_lecture,
            'Course Code': r.course_code,
            'Course Name': r.course_name,
            'Week': r.week_of_reporting,
            'Students Present': r.actual_students_present,
            'Total Registered': r.total_registered_students,
            'Venue': r.venue,
            'Topic': r.topic_taught
        })));
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Lecturer Reports');
        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
        saveAs(blob, 'lecturer_reports.xlsx');
    };

    return (
         <DashboardLayout>
        <div>
            <h2>Lecturer Dashboard</h2>
            <LecturerReportForm lecturerId={user.id} onReportSubmit={handleReportSubmit} />

            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4>My Reports</h4>
                <div>
                    <input
                        type="text"
                        className="form-control d-inline w-auto"
                        placeholder="Search reports..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ width: '250px' }}
                    />
                    <button className="btn btn-outline-secondary ms-2" onClick={exportToExcel}>
                        Export to Excel
                    </button>
                </div>
            </div>

            {filteredReports.length === 0 ? (
                <p>No reports found.</p>
            ) : (
                <div className="table-responsive">
                    <table className="table table-striped">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Course</th>
                                <th>Week</th>
                                <th>Present / Total</th>
                                <th>Venue</th>
                                <th>Topic</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredReports.map(report => (
                                <tr key={report.id}>
                                    <td>{report.date_of_lecture}</td>
                                    <td>{report.course_code} - {report.course_name}</td>
                                    <td>{report.week_of_reporting}</td>
                                    <td>{report.actual_students_present} / {report.total_registered_students}</td>
                                    <td>{report.venue}</td>
                                    <td>{report.topic_taught.substring(0, 50)}...</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
            </DashboardLayout>
    );
};

export default LecturerDashboard;