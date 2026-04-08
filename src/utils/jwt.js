const jwt = require('jsonwebtoken');
const env = require('../config/env');

const EXPIRES_IN = '7d';

function signToken({ userId, role }) {
  return jwt.sign({ userId, role }, env.jwtSecret, { expiresIn: EXPIRES_IN });
}

function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret);
}

module.exports = { signToken, verifyToken, EXPIRES_IN };

