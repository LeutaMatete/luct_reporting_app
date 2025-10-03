// server.js

// Import required modules
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// MySQL Database Connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',       // Default XAMPP username
    password: '',       // Default XAMPP password (empty)
    database: 'luct_reporting'
});

// Connect to MySQL
db.connect((err) => {
    if (err) {
        console.error('MySQL Connection Error:', err);
        return;
    }
    console.log('Connected to MySQL Database');
});

// ========================
// ROUTES
// ========================

// 1. Registration Route
app.post('/api/register', (req, res) => {
    const { full_name, email, password, role } = req.body;

    // Validate input
    if (!full_name || !email || !password || !role) {
        return res.status(400).json({ error: 'All fields are required.' });
    }

    // Validate role
    const validRoles = ['student', 'lecturer', 'pRL', 'pL'];
    if (!validRoles.includes(role)) {
        return res.status(400).json({ error: 'Invalid role.' });
    }

    // Check if email already exists
    const checkEmailQuery = 'SELECT * FROM users WHERE email = ?';
    db.query(checkEmailQuery, [email], (err, results) => {
        if (err) {
            console.error('Database error during email check:', err);
            return res.status(500).json({ error: 'Server error during registration.' });
        }

        if (results.length > 0) {
            return res.status(409).json({ error: 'Email already registered.' });
        }

        // Insert new user
        const insertUserQuery = 'INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, ?)';
        db.query(insertUserQuery, [full_name, email, password, role], (err, result) => {
            if (err) {
                console.error('Database error during user insertion:', err);
                return res.status(500).json({ error: 'Failed to register user.' });
            }

            // Return success with user info (excluding password)
            return res.status(201).json({
                message: 'User registered successfully.',
                user: {
                    id: result.insertId,
                    full_name,
                    email,
                    role
                }
            });
        });
    });
});

// 2. Login Route
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
    }

    // Find user by email
    const query = 'SELECT id, full_name, email, role FROM users WHERE email = ? AND password = ?';
    db.query(query, [email, password], (err, results) => {
        if (err) {
            console.error('Login query error:', err);
            return res.status(500).json({ error: 'Server error during login.' });
        }

        if (results.length === 0) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }

        const user = results[0];

        // Determine dashboard route based on role
        let dashboardRoute = '/dashboard';
        switch (user.role) {
            case 'student':
                dashboardRoute = '/student/dashboard';
                break;
            case 'lecturer':
                dashboardRoute = '/lecturer/dashboard';
                break;
            case 'pRL':
                dashboardRoute = '/prl/dashboard';
                break;
            case 'pL':
                dashboardRoute = '/pl/dashboard';
                break;
            default:
                dashboardRoute = '/dashboard';
        }

        // Return success with user data and redirect path
        return res.status(200).json({
            message: 'Login successful.',
            user: {
                id: user.id,
                full_name: user.full_name,
                email: user.email,
                role: user.role
            },
            redirect: dashboardRoute
        });
    });
});

// ========================
// REPORT ROUTES (Lecturer Only)
// ========================

// POST: Submit a new report
app.post('/api/reports', (req, res) => {
    const {
        faculty_name,
        class_name,
        week_of_reporting,
        date_of_lecture,
        course_name,
        course_code,
        lecturer_name,
        actual_students_present,
        total_registered_students,
        venue,
        scheduled_time,
        topic_taught,
        learning_outcomes,
        lecturer_recommendations,
        lecturer_id
    } = req.body;

    // Basic validation
    if (!lecturer_id || !course_code || !date_of_lecture) {
        return res.status(400).json({ error: 'Missing required fields.' });
    }

    const query = `
        INSERT INTO reports (
            faculty_name, class_name, week_of_reporting, date_of_lecture,
            course_name, course_code, lecturer_name, actual_students_present,
            total_registered_students, venue, scheduled_time, topic_taught,
            learning_outcomes, lecturer_recommendations, lecturer_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(query, [
        faculty_name, class_name, week_of_reporting, date_of_lecture,
        course_name, course_code, lecturer_name, actual_students_present,
        total_registered_students, venue, scheduled_time, topic_taught,
        learning_outcomes, lecturer_recommendations, lecturer_id
    ], (err, result) => {
        if (err) {
            console.error('Error inserting report:', err);
            return res.status(500).json({ error: 'Failed to submit report.' });
        }
        res.status(201).json({ message: 'Report submitted successfully.', reportId: result.insertId });
    });
});

// GET: Fetch all reports for a lecturer
app.get('/api/reports/lecturer/:lecturerId', (req, res) => {
    const { lecturerId } = req.params;
    const query = 'SELECT * FROM reports WHERE lecturer_id = ? ORDER BY date_of_lecture DESC';
    db.query(query, [lecturerId], (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch reports.' });
        }
        res.json(results);
    });
});

// GET: Fetch all reports (for PRL and PL)
app.get('/api/reports/all', (req, res) => {
    const query = `
        SELECT r.*, u.full_name as lecturer_full_name, u.email as lecturer_email
        FROM reports r
        JOIN users u ON r.lecturer_id = u.id
        ORDER BY r.date_of_lecture DESC
    `;
    db.query(query, (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch all reports.' });
        }
        res.json(results);
    });
});

// GET: Search reports (by course code, lecturer name, date, etc.)
app.get('/api/reports/search', (req, res) => {
    const { q } = req.query; // search term
    if (!q) {
        return res.status(400).json({ error: 'Search query "q" is required.' });
    }

    const term = `%${q}%`;
    const query = `
        SELECT r.*, u.full_name as lecturer_full_name
        FROM reports r
        JOIN users u ON r.lecturer_id = u.id
        WHERE 
            r.course_code LIKE ? OR
            r.course_name LIKE ? OR
            r.lecturer_name LIKE ? OR
            r.topic_taught LIKE ? OR
            u.full_name LIKE ?
        ORDER BY r.date_of_lecture DESC
    `;

    db.query(query, [term, term, term, term, term], (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Search failed.' });
        }
        res.json(results);
    });
});


// GET: Fetch all reports for students to monitor (read-only)
app.get('/api/reports/for-students', (req, res) => {
    const query = `
        SELECT 
            r.id, r.date_of_lecture, r.course_code, r.course_name, 
            r.topic_taught, r.lecturer_name, r.week_of_reporting,
            u.full_name AS lecturer_full_name
        FROM reports r
        JOIN users u ON r.lecturer_id = u.id
        ORDER BY r.date_of_lecture DESC
    `;
    db.query(query, (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch reports for students.' });
        }
        res.json(results);
    });
});

// POST: Submit a rating
app.post('/api/ratings', (req, res) => {
    const { student_id, report_id, rating, comment } = req.body;

    if (!student_id || !report_id || !rating) {
        return res.status(400).json({ error: 'Student ID, Report ID, and Rating are required.' });
    }

    if (rating < 1 || rating > 5) {
        return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
    }

    const query = `
        INSERT INTO ratings (student_id, report_id, rating, comment)
        VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
        rating = VALUES(rating),
        comment = VALUES(comment)
    `;

    db.query(query, [student_id, report_id, rating, comment || null], (err, result) => {
        if (err) {
            console.error('Rating submission error:', err);
            return res.status(500).json({ error: 'Failed to submit rating.' });
        }
        res.status(201).json({ message: 'Rating submitted successfully.' });
    });
});


// GET: Fetch student's enrolled classes
app.get('/api/students/:studentId/classes', (req, res) => {
    const { studentId } = req.params;
    const query = 'SELECT course_code, course_name FROM enrollments WHERE student_id = ?';
    db.query(query, [studentId], (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch classes.' });
        }
        res.json(results);
    });
});

// GET: All reports with average rating
app.get('/api/reports/with-ratings', (req, res) => {
    const query = `
        SELECT 
            r.*,
            u.full_name AS lecturer_full_name,
            u.email AS lecturer_email,
            COALESCE(ROUND(AVG(rt.rating), 2), 0) AS average_rating,
            COUNT(rt.id) AS rating_count
        FROM reports r
        JOIN users u ON r.lecturer_id = u.id
        LEFT JOIN ratings rt ON r.id = rt.report_id
        GROUP BY r.id
        ORDER BY r.date_of_lecture DESC
    `;
    db.query(query, (err, results) => {
        if (err) {
            console.error('Error fetching reports with ratings:', err);
            return res.status(500).json({ error: 'Failed to fetch reports with ratings.' });
        }
        res.json(results);
    });
});


// GET: Fetch ratings by student
app.get('/api/ratings/student/:studentId', (req, res) => {
    const { studentId } = req.params;
    const query = `
        SELECT r.rating, r.comment, r.report_id, rep.course_code, rep.topic_taught, rep.date_of_lecture
        FROM ratings r
        JOIN reports rep ON r.report_id = rep.id
        WHERE r.student_id = ?
    `;
    db.query(query, [studentId], (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch your ratings.' });
        }
        res.json(results);
    });
});


// Basic test route
app.get('/api/test', (req, res) => {
    res.json({ message: 'Backend is running.' });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});