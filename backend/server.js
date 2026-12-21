const express = require("express");

const bcrypt = require("bcrypt");

const session = require("express-session");

const cors = require("cors");

const { Pool } = require("pg");
require("dotenv").config();

const app = express();

app.use(cors({
    origin: true,
    credentials: true
}));

app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        maxAge: 1000 * 60 * 60 * 24 * 3
    }
}));

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

const PORT = 3000;

app.get("/", (req, res) => {
    res.send("Backend-ul Admite-mă! funcționează!");
});

app.post("/register", async (req, res) => {
    try {
        const { email, username, password } = req.body;

        if (!email || !username || !password) {
            return res.status(400).json({
                success: false,
                error: "Toate câmpurile sunt obligatorii."
            });
        }

        const existingUser = await pool.query(
            `SELECT id FROM users
             WHERE email = $1 OR username = $2`,
            [email, username]
        );

        if (existingUser.rows.length > 0) {
            return res.status(400).json({
                success: false,
                error: "Email-ul sau username-ul este deja folosit."
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const result = await pool.query(
            `INSERT INTO users (email, username, password_hash)
            VALUES ($1, $2, $3)
            RETURNING id, email, username, created_at`,
            [email, username, passwordHash]
        );

        res.status(201).json({
            success: true,
            user: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            error: "Eroare la crearea contului."
        });
    }
});

app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                error: "Email-ul și parola sunt obligatorii."
            });
        }

        const result = await pool.query(
            `SELECT id, email, username, password_hash
             FROM users
             WHERE email = $1`,
            [email]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                success: false,
                error: "Email sau parolă incorectă."
            });
        }

        const user = result.rows[0];

        const passwordCorrect = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordCorrect) {
            return res.status(401).json({
                success: false,
                error: "Email sau parolă incorectă."
            });
        }

        req.session.user = {
            id: user.id,
            email: user.email,
            username: user.username
        };


        res.json({
            success: true,
            user: {
                id: user.id,
                email: user.email,
                username: user.username
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            error: "Eroare la autentificare."
        });
    }
});

app.get("/me", (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            success: false,
            error: "Nu ești autentificat."
        });
    }

    res.json({
        success: true,
        user: req.session.user
    });
});

app.post("/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            console.error(error);

            return res.status(500).json({
                success: false,
                error: "Nu s-a putut realiza deconectarea."
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            success: true
        });
    });
});

app.listen(PORT, () => {
    console.log(`Server pornit pe http://localhost:${PORT}`);
});