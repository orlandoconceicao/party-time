const express = require('express');
const { getApiStatus, getHealth } = require('../controllers/statusController');

const router = express.Router();

router.get('/', getApiStatus);
router.get('/health', getHealth);

module.exports = router;
