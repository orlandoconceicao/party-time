const express = require('express');
const { getApiStatus, getHealth } = require('../controllers/statusController');
const partyRoutes = require('./parties');

const router = express.Router();

router.get('/', getApiStatus);
router.get('/health', getHealth);
router.use('/api/parties', partyRoutes);

module.exports = router;
