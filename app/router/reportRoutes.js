const express = require('express');
const router = express.Router();
const ReportController = require('../controller/ReportController');
const authCheck = require('../middleware/authCheck');

router.use(authCheck);
router.get('/summary', ReportController.dailySummary);
router.get('/statistics', ReportController.taskStats);
router.post('/email-summary', ReportController.sendEmailSummary);

module.exports = router;