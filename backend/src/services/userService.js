const db = require('../database/connection');

const userService = {
  // Get all users (admin only)
  getAllUsers: () => {
    return new Promise((resolve, reject) => {
      db.all('SELECT id, username, email, role, status, created_at FROM users', (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      });
    });
  },

  // Get user by ID
  getUserById: (userId) => {
    return new Promise((resolve, reject) => {
      db.get('SELECT id, username, email, role, status, created_at FROM users WHERE id = ?', [userId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  },

  // Create new user
  createUser: (username, email, password, role, status = 'active') => {
    return new Promise((resolve, reject) => {
      const query = `
        INSERT INTO users (username, email, password, role, status)
        VALUES (?, ?, ?, ?, ?)
      `;

      db.run(query, [username, email, password, role, status], function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            reject({
              code: 'DUPLICATE_USER',
              message: 'Username or email already exists'
            });
          } else {
            reject(err);
          }
        } else {
          resolve({ id: this.lastID });
        }
      });
    });
  },

  // Update user
  updateUser: (userId, updates) => {
    return new Promise((resolve, reject) => {
      const allowedFields = ['username', 'email', 'role', 'status'];
      const updateFields = [];
      const values = [];

      for (const [key, value] of Object.entries(updates)) {
        if (allowedFields.includes(key)) {
          updateFields.push(`${key} = ?`);
          values.push(value);
        }
      }

      if (updateFields.length === 0) {
        resolve({ updated: false });
        return;
      }

      values.push(userId);
      const query = `UPDATE users SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;

      db.run(query, values, function(err) {
        if (err) reject(err);
        else resolve({ updated: this.changes > 0 });
      });
    });
  },

  // Delete user (soft delete by marking inactive)
  deleteUser: (userId) => {
    return new Promise((resolve, reject) => {
      db.run('UPDATE users SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', ['inactive', userId], function(err) {
        if (err) reject(err);
        else resolve({ deleted: this.changes > 0 });
      });
    });
  }
};

module.exports = userService;
