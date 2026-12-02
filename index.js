const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('./db');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// ==========================================
// 1. THE PUBLIC HOMEPAGE
// ==========================================
app.get('/', (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Intelligent Marriage</title>
        <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7f6; margin: 0; padding: 20px; text-align: center; }
            .header { font-size: 28px; font-weight: bold; margin-bottom: 20px; }
            .text-pink { color: #f48fb1; } .text-blue { color: #4fc3f7; }
            .banner { background: #ffe4e1; padding: 50px 20px; border-radius: 8px; margin-bottom: 20px; border: 2px solid #ccc; }
            .banner h1 { color: #c2185b; font-style: italic; }
            .buttons { display: flex; justify-content: center; gap: 20px; margin-bottom: 30px; }
            .btn { padding: 15px 30px; border: none; border-radius: 5px; cursor: pointer; font-weight: bold; font-size: 16px; }
            .btn-women { background-color: #c6e0b4; }
            .btn-men { background-color: #bdd7ee; }
            .grid { display: flex; justify-content: center; gap: 20px; flex-wrap: wrap; }
            .card { background: white; padding: 20px; border-radius: 8px; border: 1px solid #ddd; width: 30%; min-width: 250px; }
            .card-red { background-color: #c00000; color: white; }
            .card-orange { background-color: #ffc000; }
            .card-yellow { background-color: #ffff00; }
        </style>
    </head>
    <body>
        <div class="header">
            <span class="text-pink">Intelligent</span> <span class="text-blue">Marriage</span>
        </div>
        
        <div class="buttons">
            <button class="btn btn-women" onclick="showConstruction()">Sign up / Log in for Women</button>
            <button class="btn btn-men" onclick="showConstruction()">Sign up / Log in for Men</button>
        </div>

        <div class="banner">
            <h1>Common Minds. Connected Hearts.</h1>
        </div>

        <div class="grid">
            <div class="card">
                <div class="card-yellow" style="padding:10px; font-weight:bold;">Average<br>50% - 74%</div>
                <p>Code xxxxxxx</p>
                <button class="btn btn-women" onclick="showConstruction()">Review candidates</button>
            </div>
            <div class="card">
                <div class="card-orange" style="padding:10px; font-weight:bold;">Good<br>75% - 90%</div>
                <p>Code xxxxxxx</p>
                <button class="btn btn-men" onclick="showConstruction()">Review candidates</button>
            </div>
            <div class="card">
                <div class="card-red" style="padding:10px; font-weight:bold;">Excellent<br>91% - 100%</div>
                <p>Code xxxxxxx</p>
                <button class="btn btn-women" onclick="showConstruction()">Review candidates</button>
            </div>
        </div>

        <script>
            function showConstruction() {
                alert("🚧 Under Construction 🚧\\n\\nWe are currently finalizing the platform. Please check back soon!");
            }
        </script>
    </body>
    </html>
    `);
});

// ==========================================
// 2. THE HIDDEN ADMIN PANEL
// ==========================================
app.get('/admin', (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Admin - Intelligent Marriage</title>
        <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #1a252f; color: white; padding: 20px; }
            .container { max-width: 800px; margin: 0 auto; background: #2c3e50; padding: 30px; border-radius: 8px; }
            h1 { text-align: center; color: #1abc9c; }
            .form-group { margin-bottom: 15px; }
            label { display: block; margin-bottom: 5px; font-weight: bold; }
            input, textarea { width: 100%; padding: 10px; border-radius: 4px; border: 1px solid #ccc; box-sizing: border-box; }
            button { background: #3498db; color: white; padding: 10px 20px; border: none; border-radius: 4px; cursor: pointer; font-size: 16px; font-weight: bold; width: 100%; }
            button:hover { background: #2980b9; }
            .hidden { display: none; }
            .success { color: #2ecc71; text-align: center; margin-top: 10px; }
            .error { color: #e74c3c; text-align: center; margin-top: 10px; }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>👑 Admin Dashboard</h1>
            
            <div id="login-screen">
                <div class="form-group">
                    <label>Enter Admin Password:</label>
                    <input type="password" id="admin-password" placeholder="Enter password...">
                </div>
                <button onclick="loginAdmin()">Login</button>
                <div id="login-msg" class="error"></div>
            </div>

            <div id="admin-form" class="hidden">
                <h2>Add New Category/Question</h2>
                <div class="form-group">
                    <label>Category ID (Number):</label>
                    <input type="number" id="cat-id" placeholder="e.g. 1">
                </div>
                <div class="form-group">
                    <label>Question:</label>
                    <input type="text" id="q-text" placeholder="e.g. What is your skin color?">
                </div>
                <div class="form-group">
                    <label>Answer Options (separated by commas):</label>
                    <textarea id="a-value" rows="3" placeholder="e.g. White, Black, Brunette..."></textarea>
                </div>
                <button onclick="saveCategory()">Save to Database</button>
                <div id="save-msg" class="success"></div>
            </div>
        </div>

        <script>
            async function loginAdmin() {
                const password = document.getElementById('admin-password').value;
                const response = await fetch('/api/admin/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ password })
                });
                const data = await response.json();
                
                if(data.success) {
                    document.getElementById('login-screen').classList.add('hidden');
                    document.getElementById('admin-form').classList.remove('hidden');
                } else {
                    document.getElementById('login-msg').innerText = "Incorrect Password.";
                }
            }

            async function saveCategory() {
                const category_id = document.getElementById('cat-id').value;
                const question_text = document.getElementById('q-text').value;
                const answer_value = document.getElementById('a-value').value;

                if(!category_id || !question_text || !answer_value) {
                    alert("Please fill all fields.");
                    return;
                }

                const response = await fetch('/api/admin/category', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ category_id, question_text, answer_value })
                });
                
                if(response.ok) {
                    document.getElementById('save-msg').innerText = "✅ Category saved successfully!";
                    document.getElementById('q-text').value = '';
                    document.getElementById('a-value').value = '';
                } else {
                    alert("Error saving data.");
                }
            }
        </script>
    </body>
    </html>
    `);
});

// ==========================================
// 3. BACKEND ROUTES
// ==========================================
app.post('/api/register', (req, res) => res.status(503).json({ error: "Under Construction" }));
app.post('/api/login', (req, res) => res.status(503).json({ error: "Under Construction" }));
app.get('/api/tiers', (req, res) => res.status(503).json({ error: "Under Construction" }));

app.post('/api/admin/login', (req, res) => {
    if (req.body.password === process.env.ADMIN_PASSWORD) {
        res.json({ success: true });
    } else {
        res.status(401).json({ success: false });
    }
});

app.post('/api/admin/category', async (req, res) => {
    try {
        const { category_id, question_text, answer_value } = req.body;
        await pool.query(
            'INSERT INTO features (user_id, question_id, answer_value) VALUES (NULL, $1, $2)',
            [category_id, `${question_text} :: ${answer_value}`]
        );
        res.status(201).json({ message: "Saved" });
    } catch (err) {
        res.status(500).json({ error: "Failed" });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
