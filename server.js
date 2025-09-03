const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());

// MySQL Connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', // use your actual MySQL password
    database: 'login_system' // make sure this DB exists
});

db.connect((err) => {
    if (err) {
        console.error('DB connection error:', err);
        return;
    }
    console.log('✅ Connected to MySQL database');
});

// POST /signup
app.post('/signup', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).send("Missing fields");

    // Check if username already exists
    const checkQuery = 'SELECT * FROM users WHERE username = ?';
    db.query(checkQuery, [username], (err, results) => {
        if (err) return res.status(500).send("Server error");

        if (results.length > 0) {
            return res.status(409).send("Username already exists");
        }

        // Insert new user
        const insertQuery = 'INSERT INTO users (username, password) VALUES (?, ?)';
        db.query(insertQuery, [username, password], (err, result) => {
            if (err) return res.status(500).send("Error creating user");
            res.status(200).send("User registered successfully");
        });
    });
});

// POST /login
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    console.log("🛂 Login attempt:", username, password); // Check incoming values

    if (!username || !password) return res.status(400).send("Missing fields");

    const query = 'SELECT * FROM users WHERE username = ? AND password = ?';
    db.query(query, [username, password], (err, results) => {
        if (err) {
            console.error("❌ DB error:", err);
            return res.status(500).send("Server error");
        }

        console.log("✅ Query results:", results); // Log what DB returns

        if (results.length > 0) {
            res.status(200).send("Login successful");
        } else {
            res.status(401).send("Invalid username or password");
        }
    });
});


app.listen(port, () => {
    console.log(`🚀 Server running on http://localhost:${port}`);
});



