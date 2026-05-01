const mockDataStore = require('../utils/mockData');
const { asyncHandler, NotFoundError } = require('../utils/errors');
const { ERROR_MESSAGES } = require('../utils/constants');

const VALID_TYPES = ['buy_in', 'win', 'free_chips', 'cash_out', 'blind', 'raise', 'call'];
const DEFAULT_PAGE_LIMIT = 20;
const MAX_PAGE_LIMIT = 100;

function buildPageUrl(req, page, limit) {
  const url = new URL(`${req.protocol}://${req.get('host')}${req.baseUrl}${req.path}`);
  for (const [key, value] of Object.entries(req.query)) {
    if (key !== 'page' && key !== 'limit') url.searchParams.set(key, value);
  }
  url.searchParams.set('page', page);
  url.searchParams.set('limit', limit);
  return url.toString();
}

/**
 * @route   GET api/ledger
 * @desc    Get all ledger entries for the authenticated user (paginated, newest first)
 * @access  Private
 */
exports.getLedger = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const user = mockDataStore.users.findById(userId);

  if (!user) {
    throw new NotFoundError(ERROR_MESSAGES.USER_NOT_FOUND);
  }
  const walletAddress = user.email;
  let entries = mockDataStore.ledger.findByWalletAddress(walletAddress);

  const { type } = req.query;
  if (type && VALID_TYPES.includes(type)) {
    entries = entries.filter((entry) => entry.type === type);
  }

  const count = entries.length;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(MAX_PAGE_LIMIT, Math.max(1, parseInt(req.query.limit, 10) || DEFAULT_PAGE_LIMIT));
  const totalPages = Math.ceil(count / limit) || 1;

  const results = entries.slice((page - 1) * limit, page * limit);

  return res.json({
    count,
    next: page < totalPages ? buildPageUrl(req, page + 1, limit) : null,
    previous: page > 1 ? buildPageUrl(req, page - 1, limit) : null,
    results,
  });
});


