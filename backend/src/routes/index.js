const express = require('express');
const { getApiStatus, getHealth } = require('../controllers/statusController');
const partyRoutes = require('./parties');
const serviceRoutes = require('../../routes/service');

const router = express.Router();

router.get('/', getApiStatus);
router.get('/health', getHealth);
router.use('/api/parties', partyRoutes);
router.use('/api/services', serviceRoutes);

module.exports = router;
