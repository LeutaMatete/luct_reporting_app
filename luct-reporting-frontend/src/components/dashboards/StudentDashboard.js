// src/components/dashboards/StudentDashboard.js
import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import DashboardLayout from '../DashboardLayout';
import './StudentDashboard.css';

const StudentDashboard = () => {
  const [user, setUser] = useState(null);
  const [classes, setClasses] = useState([]);
  const [reports, setReports] = useState([]);
  const [ratings, setRatings] = useState({});
  const [comments, setComments] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState({});

  // Load user from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      window.location.href = '/login';
      return;
    }
    try {
      const parsed = JSON.parse(storedUser);
      if (parsed.role !== 'student') {
        window.location.href = '/login';
        return;
      }
      setUser(parsed);
    } catch (e) {
      window.location.href = '/login';
    }
  }, []);

  const loadData = useCallback(async () => {
    if (!user) return;

    let isMounted = true;
    try {
      setError(null);
      setLoading(true);

      // Use full URL to backend (no import needed)
      const backendUrl = 'http://localhost:5000/api';

      const [classesRes, reportsRes, ratingsRes] = await Promise.all([
        axios.get(`${backendUrl}/students/${user.id}/classes`),
        axios.get(`${backendUrl}/reports/for-students`),
        axios.get(`${backendUrl}/ratings/student/${user.id}`),
      ]);

      if (!isMounted) return;

      setClasses(Array.isArray(classesRes.data) ? classesRes.data : []);
      setReports(Array.isArray(reportsRes.data) ? reportsRes.data : []);

      const ratingsMap = {};
      const commentsMap = {};
      (Array.isArray(ratingsRes.data) ? ratingsRes.data : []).forEach((r) => {
        ratingsMap[r.report_id] = r.rating;
        commentsMap[r.report_id] = r.comment || '';
      });
      setRatings(ratingsMap);
      setComments(commentsMap);
    } catch (err) {
      console.error('Failed to load data:', err);
      if (isMounted) {
        setError('Failed to load dashboard data. Please try again later.');
      }
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }

    return () => {
      isMounted = false;
    };
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleStarClick = (reportId, value) => {
    setRatings((prev) => ({ ...prev, [reportId]: value }));
  };

  const handleCommentChange = (e, reportId) => {
    setComments((prev) => ({ ...prev, [reportId]: e.target.value }));
  };

  const handleSubmit = async (reportId) => {
    const rating = ratings[reportId];
    if (!rating || rating < 1 || rating > 5) {
      alert('Please select a rating between 1 and 5 stars.');
      return;
    }

    setSubmitting((prev) => ({ ...prev, [reportId]: true }));
    try {
      await axios.post('http://localhost:5000/api/ratings', {
        student_id: user.id,
        report_id: reportId,
        rating,
        comment: comments[reportId] || '',
      });
      alert('Rating submitted successfully!');
    } catch (err) {
      console.error('Failed to submit rating:', err);
      alert('Failed to submit rating. Please try again.');
    } finally {
      setSubmitting((prev) => ({ ...prev, [reportId]: false }));
    }
  };

  if (loading && !user) {
    return (
      <DashboardLayout>
        <div className="student-loading" role="status" aria-live="polite">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
      <div className="student-error" role="alert">
        <p className="text-danger">{error}</p>
      </div>
    </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="student-dashboard">
        <h2 className="dashboard-title">Student Dashboard</h2>

        {/* My Classes */}
        <div className="card mb-4">
          <div className="card-header">My Classes</div>
          <div className="card-body">
            {classes.length === 0 ? (
              <p className="text-muted">You are not enrolled in any classes.</p>
            ) : (
              <div className="classes-grid">
                {classes.map((cls) => (
                  <div key={cls.id || cls.course_code} className="class-item">
                    <strong>{cls.course_code}</strong>
                    <div>{cls.course_name}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Monitor & Rate Lectures */}
        <div className="card">
          <div className="card-header">Monitor Lectures & Submit Ratings</div>
          <div className="card-body">
            {reports.length === 0 ? (
              <p className="text-muted">No lecture reports available for monitoring.</p>
            ) : (
              <div className="reports-list">
                {reports.map((report) => (
                  <div key={report.id} className="report-card">
                    <div className="report-header">
                      <span className="course-code">{report.course_code}</span>
                      <span className="badge bg-info">Week {report.week_of_reporting}</span>
                    </div>
                    <div className="report-body">
                      <p><strong>Lecturer:</strong> {report.lecturer_name || report.lecturer_full_name}</p>
                      <p><strong>Date:</strong> {report.date_of_lecture}</p>
                      <p><strong>Topic:</strong> {report.topic_taught}</p>

                      {/* Rating */}
                      <div className="rating-section">
                        <label htmlFor={`rating-${report.id}`}>Rating:</label>
                        <div className="stars" role="radiogroup" aria-labelledby={`rating-${report.id}`}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              className={`star-btn ${ratings[report.id] >= star ? 'active' : ''}`}
                              onClick={() => handleStarClick(report.id, star)}
                              disabled={submitting[report.id]}
                              aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                            >
                              ★
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="comment-section mt-2">
                        <label htmlFor={`comment-${report.id}`}>Comment (Optional):</label>
                        <textarea
                          id={`comment-${report.id}`}
                          className="form-control"
                          rows="2"
                          value={comments[report.id] || ''}
                          onChange={(e) => handleCommentChange(e, report.id)}
                          disabled={submitting[report.id]}
                        />
                      </div>

                      <button
                        className="btn btn-primary mt-2"
                        onClick={() => handleSubmit(report.id)}
                        disabled={!ratings[report.id] || submitting[report.id]}
                      >
                        {submitting[report.id] ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                            Submitting...
                          </>
                        ) : (
                          'Submit Rating'
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StudentDashboard;