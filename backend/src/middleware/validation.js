// Input validation utilities

const validateFinancialRecord = (data) => {
  const errors = [];

  if (!data.amount || typeof data.amount !== 'number' || data.amount <= 0) {
    errors.push('Amount must be a positive number');
  }

  if (!data.type || !['income', 'expense'].includes(data.type)) {
    errors.push('Type must be either "income" or "expense"');
  }

  if (!data.category || typeof data.category !== 'string' || data.category.trim().length === 0) {
    errors.push('Category must be a non-empty string');
  }

  if (!data.transaction_date) {
    errors.push('Transaction date is required');
  } else if (isNaN(Date.parse(data.transaction_date))) {
    errors.push('Transaction date must be a valid date');
  }

  if (data.description && typeof data.description !== 'string') {
    errors.push('Description must be a string');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

const validateUser = (data) => {
  const errors = [];

  if (!data.username || typeof data.username !== 'string' || data.username.trim().length < 3) {
    errors.push('Username must be at least 3 characters long');
  }

  if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push('Email must be a valid email address');
  }

  if (!data.role || !['viewer', 'analyst', 'admin'].includes(data.role)) {
    errors.push('Role must be one of: viewer, analyst, admin');
  }

  if (data.status && !['active', 'inactive'].includes(data.status)) {
    errors.push('Status must be either "active" or "inactive"');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

const validateFilters = (query) => {
  const errors = [];

  if (query.startDate && isNaN(Date.parse(query.startDate))) {
    errors.push('startDate must be a valid date');
  }

  if (query.endDate && isNaN(Date.parse(query.endDate))) {
    errors.push('endDate must be a valid date');
  }

  if (query.type && !['income', 'expense'].includes(query.type)) {
    errors.push('type must be either "income" or "expense"');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

module.exports = {
  validateFinancialRecord,
  validateUser,
  validateFilters
};
