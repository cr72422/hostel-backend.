const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');

const app = express();
const PORT = 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// MySQL connection setup - update credentials as needed
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',         // your MySQL username
  password: '',         // your MySQL password
  database: 'hostel_db' // your MySQL database name
});

// Connect to DB
db.connect(err => {
  if (err) throw err;
  console.log('Connected to MySQL DB!');
});

// Register student
app.post('/register', (req, res) => {
  const { name, admission_no, contact, email, address, password } = req.body;
  const sql = 'INSERT INTO students (name, admission_no, contact, email, address, password) VALUES (?, ?, ?, ?, ?, ?)';
  db.query(sql, [name, admission_no, contact, email, address, password], (err) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'Admission number already exists' });
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ message: 'Registration successful' });
  });
});

// Login route
app.post('/login', (req, res) => {
  const { admission_no, password } = req.body;

  // Admin login
  if (admission_no === 'admin' && password === 'admin') {
    return res.json({ message: 'Admin login successful', role: 'admin' });
  }

  // Student login
  const sql = 'SELECT * FROM students WHERE admission_no = ? AND password = ?';
  db.query(sql, [admission_no, password], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (results.length > 0) {
      res.json({ message: 'Student login successful', role: 'student', student: results[0] });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  });
});

// Get all rooms
app.get('/rooms', (req, res) => {
  db.query('SELECT * FROM rooms', (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(results);
  });
});

// Get all students (admin only)
app.get('/students', (req, res) => {
  db.query('SELECT * FROM students', (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(results);
  });
});

// Get all complaints (admin only)
app.get('/complaints', (req, res) => {
  const sql = `
    SELECT c.id, s.name AS student_name, c.subject, c.description
    FROM complaints c
    JOIN students s ON c.student_id = s.id
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(results);
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
