import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DashboardLayout from '../DashboardLayout';
import './PLDashboard.css';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

const PLDashboard = () => {
  const [user, setUser] = useState(null);
  const [reports, setReports] = useState([]);
  const [courses, setCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      window.location.href = '/login';
      return;
    }
    try {
      const parsed = JSON.parse(storedUser);
      if (parsed.role !== 'program_leader') {
        window.location.href = '/login';
        return;
      }
      setUser(parsed);
    } catch (e) {
      console.error('Invalid user data', e);
      window.location.href = '/login';
    }
  }, []);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        const [reportsRes, coursesRes] = await Promise.all([
          axios.get('http://localhost:5000/api/reports/with-ratings'),
          axios.get('http://localhost:5000/api/courses'),
        ]);
        setReports(Array.isArray(reportsRes.data) ? reportsRes.data : []);
        setCourses(Array.isArray(coursesRes.data) ? coursesRes.data : []);
      } catch (err) {
        console.error('Failed to load data:', err);
        alert('Failed to load dashboard. Please ensure the backend is running.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const filteredReports = reports.filter(report =>
    (report.course_code || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (report.course_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (report.lecturer_name || report.lecturer_full_name || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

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
    XLSX.utils.book_append_sheet(workbook, worksheet, 'PL_Lecture_Reports');
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, 'LUCT_PL_Lecture_Reports.xlsx');
  };

  if (loading && !user) {
    return (
      <DashboardLayout>
        <div className="pl-loading" style={{ textAlign: 'center', padding: '2rem' }}>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p>Verifying access...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="pl-dashboard">
        <h2 className="dashboard-title">Program Leader Dashboard</h2>

        {}
        <div className="card mb-4">
          <div className="card-header">Courses & Module Assignment</div>
          <div className="card-body">
            <p className="text-muted">
              Add new courses or assign modules to lecturers under your program.
            </p>
            <div className="assigned-courses">
              <h5>Assigned Courses</h5>
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>Course Code</th>
                      <th>Course Name</th>
                      <th>Lecturer</th>
                      <th>Faculty</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courses.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="text-center">No courses assigned yet.</td>
                      </tr>
                    ) : (
                      courses.map((course) => (
                        <tr key={course.id}>
                          <td>{course.course_code}</td>
                          <td>{course.course_name}</td>
                          <td>{course.assigned_lecturer || '—'}</td>
                          <td>{course.faculty_name}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {}
        <div className="card mb-4">
          <div className="card-header d-flex justify-content-between align-items-center">
            <span>Reports from Principal Lecturers</span>
            <div className="d-flex gap-2">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Search reports..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: '300px' }}
              />
              <button className="btn btn-outline-secondary btn-sm" onClick={exportToExcel}>
                Export Excel
              </button>
            </div>
          </div>
          <div className="card-body">
            {filteredReports.length === 0 ? (
              <p className="text-muted">No reports available from PRLs.</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Course</th>
                      <th>Lecturer</th>
                      <th>Week</th>
                      <th>Avg Rating</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredReports.slice(0, 5).map(report => (
                      <tr key={report.id}>
                        <td>{report.date_of_lecture}</td>
                        <td>{report.course_code} — {report.course_name}</td>
                        <td>{report.lecturer_name || report.lecturer_full_name}</td>
                        <td>{report.week_of_reporting}</td>
                        <td>
                          {(report.avg_rating || report.average_rating) > 0 ? (
                            <span className="badge bg-success">{(report.avg_rating || report.average_rating).toFixed(1)} ★</span>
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

        {/* Monitoring Summary */}
        <div className="card">
          <div className="card-header">Monitoring Overview</div>
          <div className="card-body">
            <div className="monitoring-summary d-flex gap-3">
              <div className="summary-card text-center p-3 border rounded w-100">
                <h6>Total Courses</h6>
                <p className="stat-number h4">{courses.length}</p>
              </div>
              <div className="summary-card text-center p-3 border rounded w-100">
                <h6>Total Reports</h6>
                <p className="stat-number h4">{reports.length}</p>
              </div>
              <div className="summary-card text-center p-3 border rounded w-100">
                <h6>Avg Rating</h6>
                <p className="stat-number h4">
                  {reports.length > 0
                    ? (reports.reduce((sum, r) => sum + (r.avg_rating || 0), 0) / reports.length).toFixed(1)
                    : '0.0'} ★
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default PLDashboard;