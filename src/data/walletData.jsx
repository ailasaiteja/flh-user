// src/data/walletData.js

export const userWallet = {
  id: 1,
  userId: 'user123',
  balance: 2500,
  pending: 1200,
  totalEarned: 12500,
  transactions: [
    {
      id: 'TXN001',
      type: 'credit',
      amount: 5000,
      description: 'Initial Deposit',
      date: '2024-01-15',
      status: 'completed',
      source: 'deposit'
    },
    {
      id: 'TXN002',
      type: 'debit',
      amount: 1500,
      description: 'Scheme Purchase - PM Awas Yojana',
      date: '2024-01-16',
      status: 'completed',
      source: 'scheme'
    },
    {
      id: 'TXN003',
      type: 'credit',
      amount: 300,
      description: 'ECB Cashback - Amazon Purchase',
      date: '2024-01-17',
      status: 'completed',
      source: 'ecb'
    }
  ],
  linkedAccounts: [
    {
      id: 1,
      type: 'bank',
      bankName: 'State Bank of India',
      accountNumber: 'XXXXXX1234',
      ifscCode: 'SBIN0000123',
      isPrimary: true
    },
    {
      id: 2,
      type: 'upi',
      upiId: 'user123@oksbi',
      isPrimary: false
    }
  ]
};

// Function to get wallet balance
export const getWalletBalance = () => {
  return userWallet.balance;
};

// Function to add money to wallet
export const addMoneyToWallet = (amount, paymentMethod) => {
  const transaction = {
    id: `TXN${Date.now()}`,
    type: 'credit',
    amount: amount,
    description: `Wallet Recharge via ${paymentMethod}`,
    date: new Date().toISOString().split('T')[0],
    status: 'completed',
    source: 'deposit'
  };
  
  userWallet.balance += amount;
  userWallet.transactions.unshift(transaction);
  
  localStorage.setItem('userWallet', JSON.stringify(userWallet));
  return transaction;
};

// Function to make payment from wallet
export const makePaymentFromWallet = (amount, description, source) => {
  if (userWallet.balance < amount) {
    throw new Error('Insufficient balance');
  }
  
  const transaction = {
    id: `TXN${Date.now()}`,
    type: 'debit',
    amount: amount,
    description: description,
    date: new Date().toISOString().split('T')[0],
    status: 'completed',
    source: source
  };
  
  userWallet.balance -= amount;
  userWallet.transactions.unshift(transaction);
  
  localStorage.setItem('userWallet', JSON.stringify(userWallet));
  return transaction;
};

// Function to add pending cashback
export const addPendingCashback = (amount, description) => {
  userWallet.pending += amount;
  userWallet.totalEarned += amount;
  
  const transaction = {
    id: `CBK${Date.now()}`,
    type: 'pending',
    amount: amount,
    description: description,
    date: new Date().toISOString().split('T')[0],
    status: 'pending',
    source: 'ecb'
  };
  
  userWallet.transactions.unshift(transaction);
  localStorage.setItem('userWallet', JSON.stringify(userWallet));
  return transaction;
};

// Function to clear pending cashback (when processed)
export const clearPendingCashback = (amount) => {
  userWallet.pending -= amount;
  userWallet.balance += amount;
  localStorage.setItem('userWallet', JSON.stringify(userWallet));
};

// Function to get transaction history
export const getTransactionHistory = (limit = 10) => {
  return userWallet.transactions.slice(0, limit);
};

// Function to get wallet summary
export const getWalletSummary = () => {
  return {
    balance: userWallet.balance,
    pending: userWallet.pending,
    totalEarned: userWallet.totalEarned,
    totalTransactions: userWallet.transactions.length
  };
};

// Load wallet from localStorage on app start
export const loadWalletFromStorage = () => {
  const savedWallet = localStorage.getItem('userWallet');
  if (savedWallet) {
    Object.assign(userWallet, JSON.parse(savedWallet));
  }
};

// Initialize wallet
loadWalletFromStorage();