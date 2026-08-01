const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { users } = require('../models/userModel');

const JWT_SECRET = process.env.JWT_SECRET || 'meus-habitus-secret';

function registerUser({ name, email, password }) {
  const existingUser = users.find((user) => user.email === email);
  if (existingUser) {
    const error = new Error('E-mail já cadastrado.');
    error.statusCode = 409;
    throw error;
  }

  const hashedPassword = bcrypt.hashSync(password, 10);
  const user = {
    id: users.length + 1,
    name,
    email,
    password: hashedPassword,
    startDate: null,
    dailyAttitudes: {}
  };

  users.push(user);
  return {
    id: user.id,
    name: user.name,
    email: user.email
  };
}

function loginUser({ email, password }) {
  const user = users.find((item) => item.email === email);
  if (!user) {
    const error = new Error('Credenciais inválidas.');
    error.statusCode = 401;
    throw error;
  }

  const isValidPassword = bcrypt.compareSync(password, user.password);
  if (!isValidPassword) {
    const error = new Error('Credenciais inválidas.');
    error.statusCode = 401;
    throw error;
  }

  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '8h' });
  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  };
}

module.exports = {
  registerUser,
  loginUser
};
