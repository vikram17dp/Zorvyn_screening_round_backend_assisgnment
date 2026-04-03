const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const recordService = require('../services/recordService');

// Get dashboard summary for user
router.get('/summary', authenticate, authorize('viewer', 'analyst', 'admin'), async (req, res) => {
  try {
    const userId = req.user.id;

    const summary = await recordService.getUserSummary(userId);

    res.json({
      success: true,
      data: {
        userId,
        totalIncome: summary.total_income,
        totalExpenses: summary.total_expenses,
        netBalance: summary.net_balance,
        totalRecords: summary.total_records
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard summary',
      error: error.message
    });
  }
});

// Get category-wise breakdown
router.get('/breakdown/category', authenticate, authorize('viewer', 'analyst', 'admin'), async (req, res) => {
  try {
    const { type } = req.query;
    const userId = req.user.id;

    const breakdown = await recordService.getCategoryBreakdown(userId, type);

    res.json({
      success: true,
      data: breakdown,
      filters: {
        userId,
        type: type || 'all'
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching category breakdown',
      error: error.message
    });
  }
});

// Get monthly summary/trends
router.get('/trends/monthly', authenticate, authorize('viewer', 'analyst', 'admin'), async (req, res) => {
  try {
    const userId = req.user.id;

    const trends = await recordService.getMonthlySummary(userId);

    res.json({
      success: true,
      data: trends,
      userId
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching monthly trends',
      error: error.message
    });
  }
});

// Get comprehensive dashboard data
router.get('/overview', authenticate, authorize('viewer', 'analyst', 'admin'), async (req, res) => {
  try {
    const userId = req.user.id;

    const summary = await recordService.getUserSummary(userId);
    const categoryBreakdown = await recordService.getCategoryBreakdown(userId);
    const monthlyTrends = await recordService.getMonthlySummary(userId);
    const recentRecords = await recordService.getRecords({ userId }, 10, 0);

    res.json({
      success: true,
      data: {
        summary: {
          totalIncome: summary.total_income,
          totalExpenses: summary.total_expenses,
          netBalance: summary.net_balance,
          totalRecords: summary.total_records
        },
        categoryBreakdown,
        monthlyTrends,
        recentActivity: recentRecords
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard overview',
      error: error.message
    });
  }
});

module.exports = router;
