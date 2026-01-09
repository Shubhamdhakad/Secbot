const jwt = require('jsonwebtoken');

const login = (req, res) => {
    const { email, password } = req.body;
 console.log(process.env.JWT_SECRET);
    // Hardcoded credentials
    const validEmail = "admin@example.com";
    const validPassword = "password123";

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
    }

    if (email === validEmail && password === validPassword) {
        // Generate JWT Token
        const token = jwt.sign(
            { email: validEmail, role: "admin" }, // Payload
            process.env.JWT_SECRET,
            { expiresIn: "1h" } // Token expiration
        );

        return res.status(200).json({
            message: "Login successful",
            token: token,
            user: {
                email: validEmail,
                role: "admin"
            }
        });
    } else {
        return res.status(401).json({ message: "Invalid credentials" });
    }
};

module.exports = { login };
