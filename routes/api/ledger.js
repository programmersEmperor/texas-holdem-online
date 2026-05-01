const express = require('express');
const router = express.Router();
const validateToken = require('../../middleware/auth');
const { getLedger } = require('../../controllers/ledger');

router.get('/', validateToken, getLedger);

module.exports = router;
