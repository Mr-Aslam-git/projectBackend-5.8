// users.js
const bcrypt = require('bcryptjs');

const users = [];

// helper to create a user (run once or call from code)
async function createUser({ username, password }) {
  const salt = await bcrypt.genSalt(10);
  const hashed = await bcrypt.hash(password, salt);
  const user = { id: users.length + 1, username, password: hashed };
  users.push(user);
  return { ...user, password: undefined };
}

async function findUserByUsername(username) {
  return users.find(u => u.username === username);
}

async function verifyPassword(user, plainPassword) {
  return bcrypt.compare(plainPassword, user.password);
}

module.exports = { users, createUser, findUserByUsername, verifyPassword };
