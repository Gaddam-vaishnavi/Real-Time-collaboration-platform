const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('../models/User');

const router = express.Router();

// REGISTER USER
router.post('/register', async (req, res) => {

  try {

    const { username, email, password } = req.body;

    // Check if user exists
    let user = await User.findOne({ email });

    if (user) {
      return res.status(400).json({
        msg: 'User already exists'
      });
    }

    // Create new user
    user = new User({
      username,
      email,
      password
    });

    // Encrypt password
    const salt = await bcrypt.genSalt(10);

    user.password = await bcrypt.hash(password, salt);

    // Save user
    await user.save();

    // Create JWT token
    const payload = {
      user: {
        id: user.id
      }
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '1d' },
      (err, token) => {

        if (err) throw err;

        res.json({ token });

      }
    );

  } catch (error) {

    console.error(error.message);

    res.status(500).send('Server Error');

  }

});

// LOGIN USER
router.post('/login', async (req, res) => {

  try {

    const { email, password } = req.body;

    // Check user
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        msg: 'Invalid Credentials'
      });
    }

    // Compare password
    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        msg: 'Invalid Credentials'
      });
    }

    // JWT payload
    const payload = {
      user: {
        id: user.id
      }
    };

    // Generate token
    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '1d' },
      (err, token) => {

        if (err) throw err;

        res.json({ token });

      }
    );

  } catch (error) {

    console.error(error.message);

    res.status(500).send('Server Error');

  }

});

module.exports = router;