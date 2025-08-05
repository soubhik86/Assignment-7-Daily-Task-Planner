const express = require('express');
const router = express.Router();
const LabelController = require('../controller/LabelController');
const authCheck = require('../middleware/authCheck');

router.use(authCheck);
router.post('/create/lable', LabelController.addLabel);
router.get('/lables', LabelController.listLabels);

module.exports = router;