const db = require('../database/connection');

const recordService = {
  // Get all records with filtering and pagination
  getRecords: (filters = {}, limit = 50, offset = 0) => {
    return new Promise((resolve, reject) => {
      let query = 'SELECT * FROM financial_records WHERE 1=1';
      const params = [];

      if (filters.userId) {
        query += ' AND user_id = ?';
        params.push(filters.userId);
      }

      if (filters.type) {
        query += ' AND type = ?';
        params.push(filters.type);
      }

      if (filters.category) {
        query += ' AND category = ?';
        params.push(filters.category);
      }

      if (filters.startDate) {
        query += ' AND transaction_date >= ?';
        params.push(filters.startDate);
      }

      if (filters.endDate) {
        query += ' AND transaction_date <= ?';
        params.push(filters.endDate);
      }

      // Add ordering and pagination
      query += ' ORDER BY transaction_date DESC LIMIT ? OFFSET ?';
      params.push(limit, offset);

      db.all(query, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      });
    });
  },

  // Get record by ID
  getRecordById: (recordId) => {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM financial_records WHERE id = ?', [recordId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  },

  // Create new financial record
  createRecord: (userId, amount, type, category, description, transactionDate) => {
    return new Promise((resolve, reject) => {
      const query = `
        INSERT INTO financial_records (user_id, amount, type, category, description, transaction_date)
        VALUES (?, ?, ?, ?, ?, ?)
      `;

      db.run(
        query,
        [userId, amount, type, category, description || null, transactionDate],
        function(err) {
          if (err) reject(err);
          else resolve({ id: this.lastID });
        }
      );
    });
  },

  // Update financial record
  updateRecord: (recordId, updates) => {
    return new Promise((resolve, reject) => {
      const allowedFields = ['amount', 'type', 'category', 'description', 'transaction_date'];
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

      values.push(recordId);
      const query = `UPDATE financial_records SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;

      db.run(query, values, function(err) {
        if (err) reject(err);
        else resolve({ updated: this.changes > 0 });
      });
    });
  },

  // Delete record
  deleteRecord: (recordId) => {
    return new Promise((resolve, reject) => {
      db.run('DELETE FROM financial_records WHERE id = ?', [recordId], function(err) {
        if (err) reject(err);
        else resolve({ deleted: this.changes > 0 });
      });
    });
  },

  // Get user's total income, expenses, and net balance
  getUserSummary: (userId) => {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT
          SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
          SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expenses,
          SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END) as net_balance,
          COUNT(*) as total_records
        FROM financial_records
        WHERE user_id = ?
      `;

      db.get(query, [userId], (err, row) => {
        if (err) reject(err);
        else {
          resolve({
            total_income: row.total_income || 0,
            total_expenses: row.total_expenses || 0,
            net_balance: row.net_balance || 0,
            total_records: row.total_records || 0
          });
        }
      });
    });
  },

  // Get category-wise breakdown
  getCategoryBreakdown: (userId, type = null) => {
    return new Promise((resolve, reject) => {
      let query = `
        SELECT
          category,
          type,
          COUNT(*) as record_count,
          SUM(amount) as total_amount
        FROM financial_records
        WHERE user_id = ?
      `;
      const params = [userId];

      if (type) {
        query += ' AND type = ?';
        params.push(type);
      }

      query += ' GROUP BY category, type ORDER BY total_amount DESC';

      db.all(query, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      });
    });
  },

  // Get monthly summary
  getMonthlySummary: (userId) => {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT
          strftime('%Y-%m', transaction_date) as month,
          type,
          SUM(amount) as total_amount,
          COUNT(*) as record_count
        FROM financial_records
        WHERE user_id = ?
        GROUP BY month, type
        ORDER BY month DESC
        LIMIT 12
      `;

      db.all(query, [userId], (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      });
    });
  }
};

module.exports = recordService;
