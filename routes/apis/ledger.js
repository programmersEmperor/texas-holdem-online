const express = require('express');
const router = express.Router();
const validateToken = require('../../middleware/auth');

/**
 * Ledger entries (transactions). Placeholder response until persisted history exists.
 */
router.get('/', validateToken, (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));

  res.json({
    success: true,
    results: [],
    currentPage: page,
    limit,
    total: 0,
    ...(req.query.type ? { filterType: req.query.type } : {}),
  });
});

module.exports = router;
