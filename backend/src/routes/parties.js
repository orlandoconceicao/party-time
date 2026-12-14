const express = require('express');
const {
  getAllParties,
  getParty,
  updateParty,
  deleteParty,
} = require('../controllers/partyController');

const router = express.Router();

router.get('/', getAllParties);
router.get('/:id', getParty);
router.put('/:id', updateParty);
router.delete('/:id', deleteParty);

module.exports = router;
