const express = require('express');
const router = express.Router();
const ReminderController = require('../controller/ReminderController');
const authCheck = require('../middleware/authCheck');

router.use(authCheck);
router.post('/set/reminder', ReminderController.setReminder);
router.put('/update/reminder/:id', ReminderController.editReminder);
router.delete('/delete/reminder/:id', ReminderController.deleteReminder);

module.exports = router;