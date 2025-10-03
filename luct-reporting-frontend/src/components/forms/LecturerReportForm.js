// src/components/forms/LecturerReportForm.js
import React, { useState } from 'react';
import axios from 'axios';

const LecturerReportForm = ({ lecturerId, onReportSubmit }) => {
    const [formData, setFormData] = useState({
        faculty_name: '',
        class_name: '',
        week_of_reporting: 1,
        date_of_lecture: '',
        course_name: '',
        course_code: '',
        lecturer_name: '',
        actual_students_present: '',
        total_registered_students: '',
        venue: '',
        scheduled_time: '',
        topic_taught: '',
        learning_outcomes: '',
        lecturer_recommendations: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = { ...formData, lecturer_id: lecturerId };
            await axios.post('/api/reports', payload);
            alert('Report submitted successfully!');
            onReportSubmit(); // Refresh report list
            // Reset form
            setFormData({
                faculty_name: '',
                class_name: '',
                week_of_reporting: 1,
                date_of_lecture: '',
                course_name: '',
                course_code: '',
                lecturer_name: '',
                actual_students_present: '',
                total_registered_students: '',
                venue: '',
                scheduled_time: '',
                topic_taught: '',
                learning_outcomes: '',
                lecturer_recommendations: ''
            });
        } catch (err) {
            alert('Failed to submit report: ' + (err.response?.data?.error || err.message));
        }
    };

    return (
        <div className="card mb-4">
            <div className="card-header">
                <h5>Submit Weekly Report</h5>
            </div>
            <div className="card-body">
                <form onSubmit={handleSubmit}>
                    <div className="row">
                        <div className="col-md-6">
                            <div className="mb-3">
                                <label>Faculty Name</label>
                                <input type="text" className="form-control" name="faculty_name" value={formData.faculty_name} onChange={handleChange} required />
                            </div>
                            <div className="mb-3">
                                <label>Class Name</label>
                                <input type="text" className="form-control" name="class_name" value={formData.class_name} onChange={handleChange} required />
                            </div>
                            <div className="mb-3">
                                <label>Week of Reporting</label>
                                <input type="number" min="1" max="15" className="form-control" name="week_of_reporting" value={formData.week_of_reporting} onChange={handleChange} required />
                            </div>
                            <div className="mb-3">
                                <label>Date of Lecture</label>
                                <input type="date" className="form-control" name="date_of_lecture" value={formData.date_of_lecture} onChange={handleChange} required />
                            </div>
                            <div className="mb-3">
                                <label>Course Name</label>
                                <input type="text" className="form-control" name="course_name" value={formData.course_name} onChange={handleChange} required />
                            </div>
                            <div className="mb-3">
                                <label>Course Code</label>
                                <input type="text" className="form-control" name="course_code" value={formData.course_code} onChange={handleChange} required />
                            </div>
                        </div>
                        <div className="col-md-6">
                            <div className="mb-3">
                                <label>Lecturer’s Name</label>
                                <input type="text" className="form-control" name="lecturer_name" value={formData.lecturer_name} onChange={handleChange} required />
                            </div>
                            <div className="mb-3">
                                <label>Actual Students Present</label>
                                <input type="number" className="form-control" name="actual_students_present" value={formData.actual_students_present} onChange={handleChange} required />
                            </div>
                            <div className="mb-3">
                                <label>Total Registered Students</label>
                                <input type="number" className="form-control" name="total_registered_students" value={formData.total_registered_students} onChange={handleChange} required />
                            </div>
                            <div className="mb-3">
                                <label>Venue</label>
                                <input type="text" className="form-control" name="venue" value={formData.venue} onChange={handleChange} required />
                            </div>
                            <div className="mb-3">
                                <label>Scheduled Lecture Time</label>
                                <input type="text" placeholder="e.g., 09:00 - 11:00" className="form-control" name="scheduled_time" value={formData.scheduled_time} onChange={handleChange} required />
                            </div>
                            <div className="mb-3">
                                <label>Topic Taught</label>
                                <textarea className="form-control" name="topic_taught" value={formData.topic_taught} onChange={handleChange} required></textarea>
                            </div>
                            <div className="mb-3">
                                <label>Learning Outcomes</label>
                                <textarea className="form-control" name="learning_outcomes" value={formData.learning_outcomes} onChange={handleChange} required></textarea>
                            </div>
                            <div className="mb-3">
                                <label>Lecturer’s Recommendations (Optional)</label>
                                <textarea className="form-control" name="lecturer_recommendations" value={formData.lecturer_recommendations} onChange={handleChange}></textarea>
                            </div>
                        </div>
                    </div>
                    <button type="submit" className="btn btn-success">Submit Report</button>
                </form>
            </div>
        </div>
    );
};

export default LecturerReportForm;