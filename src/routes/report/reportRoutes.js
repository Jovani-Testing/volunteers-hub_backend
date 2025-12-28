const express = require('express');
const ReportController = require('../../controllers/report/reportController');
const { authMiddleware, requireRole } = require('../../middleware/auth/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/dashboard', requireRole(['super_admin']), ReportController.getDashboardStats);
router.get('/volunteers', ReportController.getVolunteerReport);
router.get('/events', ReportController.getEventReport);
router.get('/ongs', ReportController.getOngReport);
router.get('/engagement', ReportController.getEngagementMetrics);

module.exports = router;
