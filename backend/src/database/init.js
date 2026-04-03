require('dotenv').config();
const db = require('./connection');

const initDatabase = () => {
  db.serialize(() => {
    // Users table
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('viewer', 'analyst', 'admin')),
        status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'inactive')),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) console.error('Error creating users table:', err);
      else console.log('Users table ready');
    });

    // Financial records table
    db.run(`
      CREATE TABLE IF NOT EXISTS financial_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        amount REAL NOT NULL,
        type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
        category TEXT NOT NULL,
        description TEXT,
        transaction_date DATE NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `, (err) => {
      if (err) console.error('Error creating financial_records table:', err);
      else console.log('Financial records table ready');
    });

    // Insert sample data
    db.run(`
      INSERT OR IGNORE INTO users (username, email, password, role, status)
      VALUES 
        ('admin_user', 'admin@finance.com', 'hashed_password_123', 'admin', 'active'),
        ('analyst_user', 'analyst@finance.com', 'hashed_password_456', 'analyst', 'active'),
        ('viewer_user', 'viewer@finance.com', 'hashed_password_789', 'viewer', 'active')
    `, (err) => {
      if (err) console.error('Error inserting users:', err);
      else console.log('Sample users inserted');
    });

    db.run(`
      INSERT OR IGNORE INTO financial_records (user_id, amount, type, category, description, transaction_date)
      VALUES
        (1, 5000, 'income', 'salary', 'Monthly salary', '2024-01-15'),
        (1, 500, 'expense', 'utilities', 'Electric bill', '2024-01-10'),
        (1, 2000, 'expense', 'groceries', 'Monthly groceries', '2024-01-12'),
        (2, 3000, 'income', 'freelance', 'Project payment', '2024-01-18'),
        (2, 150, 'expense', 'entertainment', 'Movie tickets', '2024-01-20')
    `, (err) => {
      if (err) console.error('Error inserting records:', err);
      else console.log('Sample financial records inserted');
    });
  });

  setTimeout(() => {
    console.log('Database initialization complete!');
    db.close();
  }, 1000);
};

initDatabase();
