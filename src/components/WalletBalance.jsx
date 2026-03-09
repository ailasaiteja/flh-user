// src/components/WalletBalance.js
import React, { useState, useEffect } from 'react';
import { FaWallet } from 'react-icons/fa';
import { userWallet } from '../data/walletData';

const WalletBalance = () => {
  const [balance, setBalance] = useState(userWallet.balance);

  useEffect(() => {
    const updateBalance = () => {
      setBalance(userWallet.balance);
    };
    
    // Update balance when localStorage changes
    window.addEventListener('storage', updateBalance);
    
    // Poll for updates (can be optimized with context/state management)
    const interval = setInterval(updateBalance, 1000);
    
    return () => {
      window.removeEventListener('storage', updateBalance);
      clearInterval(interval);
    };
  }, []);

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '8px 16px',
      backgroundColor: '#f8f9fa',
      borderRadius: '20px',
      cursor: 'pointer'
    }}>
      <FaWallet style={{ color: '#27ae60' }} />
      <span style={{ fontWeight: 'bold', color: '#2c3e50' }}>
        ₹{balance}
      </span>
    </div>
  );
};

export default WalletBalance;