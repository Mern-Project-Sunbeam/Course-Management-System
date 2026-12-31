const db = require('../config/db');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs')
const logIn = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    const sql =
      'SELECT user_id, email, password, name, role, status FROM users WHERE email = ?';
    const [rows] = await db.execute(sql, [email]);

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const user = rows[0];

    if (user.status !== 'Active') {
      return res.status(403).json({
        success: false,
        message: 'Account is inactive. Contact admin.',
      });
    }
    const isMatch = await bcrypt.compare(password , user.password)
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const token = jwt.sign(
      {
        userId: user.user_id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        userId: user.user_id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

module.exports = { logIn };