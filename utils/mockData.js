const config = require('../config');

/**
 * In-memory mock data store for demo purposes
 * This replaces database operations for the demo project
 */

let users = [];
let nextUserId = 1;
let ledgerEntries = [];
let nextLedgerEntryId = 0;

/**
 * Initialize mock data with demo users
 */
const initializeMockData = () => {
  users = [
    {
      id: '1',
      name: 'Demo Player 1',
      email: 'player1@demo.com',
      password: 'hashed_password_demo', // In production, this would be hashed
      chipsAmount: config.INITIAL_CHIPS_AMOUNT,
      type: 0,
      created: new Date(),
    },
    {
      id: '2',
      name: 'Demo Player 2',
      email: 'player2@demo.com',
      password: 'hashed_password_demo',
      chipsAmount: config.INITIAL_CHIPS_AMOUNT,
      type: 0,
      created: new Date(),
    },
  ];
  nextUserId = 3;

  ledgerEntries = [
    {
        id: '1',
        walletAddress: 'player1@demo.com',
        type: 'free_chips',
        amount: 100000,
        balance: 100000,
        stack: null,
        tableId: null,
        createdAt: new Date(),
    },
    {
      id: '2',
      walletAddress: 'player2@demo.com',
      type: 'free_chips',
      amount: 100000,
      balance: 100000,
      stack: null,
      tableId: null,
      createdAt: new Date(''),
  },
  ];
  nextLedgerEntryId = 3;
};

// Initialize on module load
initializeMockData();

/**
 * Mock Data Store
 * Provides database-like operations for demo purposes
 */
const mockDataStore = {
  users: {
    /**
     * Find user by ID
     * @param {string} id - User ID
     * @returns {Object|null} User object or null
     */
    findById: (id) => {
      if (!id) return null;
      return users.find((user) => user.id === String(id)) || null;
    },

    /**
     * Find user by query (email or name)
     * @param {Object} query - Query object with email or name
     * @returns {Object|null} User object or null
     */
    findOne: (query) => {
      if (!query) return null;

      if (query.email) {
        return users.find((user) => user.email.toLowerCase() === query.email.toLowerCase().trim()) || null;
      }
      if (query.name) {
        return users.find((user) => user.name.toLowerCase() === query.name.toLowerCase().trim()) || null;
      }
      return null;
    },

    /**
     * Create new user
     * @param {Object} userData - User data object
     * @returns {Object} Created user object
     */
    create: (userData) => {
      if (!userData || !userData.email || !userData.name) {
        throw new Error('Invalid user data');
      }

      const newUser = {
        id: String(nextUserId++),
        name: userData.name.trim(),
        email: userData.email.toLowerCase().trim(),
        password: userData.password,
        chipsAmount: userData.chipsAmount || config.INITIAL_CHIPS_AMOUNT,
        type: userData.type || 0,
        created: new Date(),
      };

      users.push(newUser);
      return newUser;
    },

    /**
     * Update user by ID
     * @param {string} id - User ID
     * @param {Object} updateData - Data to update
     * @returns {Object|null} Updated user object or null
     */
    update: (id, updateData) => {
      if (!id || !updateData) return null;

      const userIndex = users.findIndex((user) => user.id === String(id));
      if (userIndex === -1) return null;

      // Merge update data with existing user
      users[userIndex] = {
        ...users[userIndex],
        ...updateData,
        // Preserve immutable fields
        id: users[userIndex].id,
        created: users[userIndex].created,
      };

      return users[userIndex];
    },

    /**
     * Get user without sensitive password field
     * @param {Object} user - User object
     * @returns {Object|null} User object without password
     */
    getUserWithoutPassword: (user) => {
      if (!user) return null;
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    },

    /**
     * Get all users (for admin purposes)
     * @returns {Array} Array of users without passwords
     */
    findAll: () => {
      return users.map((user) => mockDataStore.users.getUserWithoutPassword(user));
    },

    /**
     * Reset mock data to initial state
     */
    reset: () => {
      initializeMockData();
    },
  },

  ledger: {
    /**
     * Find all ledger entries for a user, newest first
     * @param {string} walletAddress - Wallet address
     * @returns {Array} Ledger entries sorted by createdAt descending
     */
    findByWalletAddress: (walletAddress) => {
      if (!walletAddress) return [];
      return ledgerEntries
        .filter((entry) => entry.walletAddress === String(walletAddress))
        .sort((a, b) => b.createdAt - a.createdAt);
    },

    /**
     * Find a single ledger entry by ID
     * @param {string} entryId - Ledger entry ID
     * @returns {Object|null} Ledger entry or null
     */
    findById: (entryId) => {
      if (!entryId) return null;
      return ledgerEntries.find((entry) => entry.id === String(entryId)) || null;
    },

    /**
     * Create a new ledger entry
     * @param {Object} entryData - Ledger entry data object
     * @returns {Object} Created ledger entry object
     */
    add: (entryData) => {
      if (!entryData) return null;
      const newEntry = { ...entryData, id: String(nextLedgerEntryId++), createdAt: new Date() };
      ledgerEntries.push(newEntry);
      return newEntry;
    },
  },
};

module.exports = mockDataStore;
