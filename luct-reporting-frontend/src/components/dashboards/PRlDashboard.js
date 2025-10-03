// src/components/dashboards/PRLDashboard.js
import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import DashboardLayout from '../DashboardLayout';
import './PRLDashboard.css';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

const PRLDashboard = () => {
  const [user, setUser] = useState(null);
  const [reports, setReports] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ✅ Load user ONCE on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      window.location.href = '/login';
      return;
    }
    try {
      const parsed = JSON.parse(storedUser);
      if (parsed.role !== 'principal_lecturer') {
        window.location.href = '/login';
        return;
      }
      setUser(parsed); // Only set once
    } catch (e) {
      console.error('Invalid user data', e);
      window.location.href = '/login';
    }
  }, []); // 🔒 Empty dependency = runs once

  // ✅ Fetch reports ONLY when user ID is stable
  useEffect(() => {
    if (!user?.id) return;

    let isMounted = true;

    const fetchReports = async () => {
      try {
        setError(null);
        setLoading(true);
        const res = await axios.get('http://localhost:5000/api/reports/with-ratings', {
          timeout: 10000,
        });
        if (isMounted) {
          setReports(Array.isArray(res.data) ? res.data : []);
        }
      } catch (err) {
        if (isMounted) {
          console.error('Fetch reports failed:', err);
          setError('Failed to load reports. Please check your connection.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchReports();

    return () => {
      isMounted = false; // 🛑 Prevent state update if unmounted
    };
  }, [user?.id]); // ✅ Only re-run if user ID changes (it won't)

  // ✅ Memoize filtered reports to avoid recomputation on every keystroke
  const filteredReports = useMemo(() => {
    if (!Array.isArray(reports) || !searchTerm) return reports;
    const term = searchTerm.toLowerCase();
    return reports.filter(report =>
      (report.course_code || '').toLowerCase().includes(term) ||
      (report.course_name || '').toLowerCase().includes(term) ||
      (report.lecturer_name || report.lecturer_full_name || '').toLowerCase().includes(term) ||
      (report.topic_taught || '').toLowerCase().includes(term)
    );
  }, [reports, searchTerm]);

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredReports.map(r => ({
      'Date': r.date_of_lecture || '',
      'Faculty': r.faculty_name || '',
      'Course Code': r.course_code || '',
      'Course Name': r.course_name || '',
      'Lecturer': r.lecturer_name || r.lecturer_full_name || '',
      'Week': r.week_of_reporting || '',
      'Students Present': r.actual_students || r.actual_students_present || 0,
      'Total Registered': r.registered_students || r.total_registered_students || 0,
      'Venue': r.venue || '',
      'Scheduled Time': r.scheduled_time || '',
      'Topic Taught': r.topic_taught || '',
      'Learning Outcomes': r.learning_outcomes || '',
      'Recommendations': r.recommendations || 'N/A',
      'Average Rating': (r.avg_rating || r.average_rating) > 0 ? (r.avg_rating || r.average_rating).toFixed(1) : 'N/A',
      'Ratings Count': r.total_ratings || r.rating_count || 0
    })));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'PRL_Lecture_Reports');
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, 'LUCT_PRL_Lecture_Reports.xlsx');
  };

  // ✅ Render loading state safely
  if (loading && !user) {
    return (
      <DashboardLayout>
        <div className="prl-loading" style={{ textAlign: 'center', padding: '2rem' }}>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p>Loading dashboard...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="alert alert-danger m-4">{error}</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="prl-dashboard">
        <h2 className="dashboard-title">Principal Lecturer Dashboard</h2>

        {/* Search & Export */}
        <div className="card mb-4">
          <div className="card-header d-flex justify-content-between align-items-center">
            <span>Lecture Reports & Feedback</span>
            <div className="d-flex gap-2">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Search by course, lecturer, or topic..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: '300px' }}
              />
              <button className="btn btn-outline-secondary btn-sm" onClick={exportToExcel}>
                Export Excel
              </button>
            </div>
          </div>
        </div>

        {/* Reports Table */}
        <div className="card mb-4">
          <div className="card-body">
            {filteredReports.length === 0 ? (
              <p className="text-muted">No reports found.</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>Course</th>
                      <th>Lecturer</th>
                      <th>Week</th>
                      <th>Date</th>
                      <th>Attendance</th>
                      <th>Rating</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredReports.map(report => (
                      <tr key={report.id}>
                        <td>{report.course_code} — {report.course_name}</td>
                        <td>{report.lecturer_name || report.lecturer_full_name}</td>
                        <td>Week {report.week_of_reporting}</td>
                        <td>{report.date_of_lecture}</td>
                        <td>{report.actual_students || 0} / {report.registered_students || 0}</td>
                        <td>
                          {(report.avg_rating || 0) > 0 ? (
                            <span className="badge bg-success">{(report.avg_rating).toFixed(1)} ★</span>
                          ) : (
                            <span className="text-muted">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="card">
          <div className="card-body">
            <div className="d-flex gap-3">
              <div className="text-center p-3 border rounded w-100">
                <h6>Total Reports</h6>
                <h4>{reports.length}</h4>
              </div>
              <div className="text-center p-3 border rounded w-100">
                <h6>Avg Rating</h6>
                <h4>
                  {reports.length > 0
                    ? (reports.reduce((sum, r) => sum + (r.avg_rating || 0), 0) / reports.length).toFixed(1)
                    : '0.0'} ★
                </h4>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default PRLDashboard;