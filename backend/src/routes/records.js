const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const { validateFinancialRecord, validateFilters } = require('../middleware/validation');
const recordService = require('../services/recordService');

// Get financial records with filtering
router.get('/', authenticate, authorize('viewer', 'analyst', 'admin'), async (req, res) => {
  try {
    const { userId, type, category, startDate, endDate, limit = 50, offset = 0 } = req.query;

    // Viewers and analysts can only access their own records
    const filterUserId = req.user.role === 'admin' ? (userId ? parseInt(userId) : null) : req.user.id;

    const validation = validateFilters({ type, startDate, endDate });
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors,
        code: 'VALIDATION_ERROR'
      });
    }

    const filters = {
      userId: filterUserId,
      type,
      category,
      startDate,
      endDate
    };

    const records = await recordService.getRecords(
      filters,
      Math.min(parseInt(limit) || 50, 100),
      parseInt(offset) || 0
    );

    res.json({
      success: true,
      data: records,
      pagination: {
        limit: Math.min(parseInt(limit) || 50, 100),
        offset: parseInt(offset) || 0
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching records',
      error: error.message
    });
  }
});

// Get single record
router.get('/:id', authenticate, authorize('viewer', 'analyst', 'admin'), async (req, res) => {
  try {
    const recordId = parseInt(req.params.id);
    const record = await recordService.getRecordById(recordId);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Record not found',
        code: 'RECORD_NOT_FOUND'
      });
    }

    // Viewers and analysts can only access their own records
    if (req.user.role !== 'admin' && record.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You cannot access this record',
        code: 'PERMISSION_DENIED'
      });
    }

    res.json({
      success: true,
      data: record
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching record',
      error: error.message
    });
  }
});

// Create new financial record
router.post('/', authenticate, authorize('analyst', 'admin'), async (req, res) => {
  try {
    const { userId, amount, type, category, description, transaction_date } = req.body;

    // Analysts can only create records for themselves
    const recordUserId = req.user.role === 'admin' ? (userId || req.user.id) : req.user.id;

    const validation = validateFinancialRecord({
      amount,
      type,
      category,
      description,
      transaction_date
    });

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors,
        code: 'VALIDATION_ERROR'
      });
    }

    const result = await recordService.createRecord(
      recordUserId,
      amount,
      type,
      category,
      description,
      transaction_date
    );

    res.status(201).json({
      success: true,
      message: 'Record created successfully',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating record',
      error: error.message
    });
  }
});

// Update financial record
router.put('/:id', authenticate, authorize('analyst', 'admin'), async (req, res) => {
  try {
    const recordId = parseInt(req.params.id);
    const record = await recordService.getRecordById(recordId);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Record not found',
        code: 'RECORD_NOT_FOUND'
      });
    }

    // Analysts can only update their own records
    if (req.user.role !== 'admin' && record.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You cannot update this record',
        code: 'PERMISSION_DENIED'
      });
    }

    const validation = validateFinancialRecord(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors,
        code: 'VALIDATION_ERROR'
      });
    }

    const result = await recordService.updateRecord(recordId, req.body);
    if (!result.updated) {
      return res.status(404).json({
        success: false,
        message: 'Record not found',
        code: 'RECORD_NOT_FOUND'
      });
    }

    res.json({
      success: true,
      message: 'Record updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating record',
      error: error.message
    });
  }
});

// Delete financial record
router.delete('/:id', authenticate, authorize('analyst', 'admin'), async (req, res) => {
  try {
    const recordId = parseInt(req.params.id);
    const record = await recordService.getRecordById(recordId);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Record not found',
        code: 'RECORD_NOT_FOUND'
      });
    }

    // Analysts can only delete their own records
    if (req.user.role !== 'admin' && record.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You cannot delete this record',
        code: 'PERMISSION_DENIED'
      });
    }

    const result = await recordService.deleteRecord(recordId);
    res.json({
      success: true,
      message: 'Record deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting record',
      error: error.message
    });
  }
});

module.exports = router;
