import React, { useState, useEffect } from 'react';
import { FaWallet, FaRupeeSign, FaHistory, FaArrowUp, FaArrowDown, FaPlus, FaClock, FaExchangeAlt } from 'react-icons/fa';
import { addMoneyToWallet, makePaymentFromWallet, getTransactionHistory, userWallet } from '../data/walletData';



const Wallet = () => {
  const [wallet, setWallet] = useState(userWallet);
  const [showAddMoney, setShowAddMoney] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    setTransactions(getTransactionHistory(20));
  }, []);

  const handleAddMoney = () => {
    if (!amount || amount <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    try {
      const transaction = addMoneyToWallet(parseFloat(amount), paymentMethod);
      setWallet({ ...userWallet });
      setTransactions([transaction, ...transactions.slice(0, 19)]);
      setAmount('');
      setShowAddMoney(false);
      alert(`Successfully added ₹${amount} to your wallet!`);
    } catch (error) {
      alert('Error adding money: ' + error.message);
    }
  };

  const handleWithdraw = () => {
    if (!amount || amount <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    const totalBalance = wallet.balance + wallet.pending;
    
    if (totalBalance < parseFloat(amount)) {
      alert('Insufficient balance for withdrawal');
      return;
    }

    try {
      // Withdraw from wallet balance first, then from pending if needed
      let amountToWithdraw = parseFloat(amount);
      let fromBalance = Math.min(amountToWithdraw, wallet.balance);
      let fromPending = amountToWithdraw - fromBalance;
      
      // Withdraw from wallet balance
      if (fromBalance > 0) {
        makePaymentFromWallet(
          fromBalance,
          'Withdrawal to Bank Account',
          'withdrawal'
        );
      }
      
      // Note: For pending cashback, you might need a separate function
      // Currently, we can only withdraw from available balance
      if (fromPending > 0) {
        alert(`₹${fromPending} is in pending cashback and cannot be withdrawn yet.`);
      }
      
      setWallet({ ...userWallet });
      setTransactions([...transactions.slice(0, 19)]);
      setAmount('');
      setShowWithdraw(false);
      alert(`Withdrawal request for ₹${fromBalance} submitted successfully!`);
    } catch (error) {
      alert('Error processing withdrawal: ' + error.message);
    }
  };

  

  const quickAddAmounts = [100, 500, 1000, 2000, 5000];

  const getTransactionIcon = (type) => {
    switch(type) {
      case 'credit':
        return <FaArrowUp style={{ color: '#27ae60' }} />;
      case 'debit':
        return <FaArrowDown style={{ color: '#e74c3c' }} />;
      case 'pending':
        return <FaClock style={{ color: '#f39c12' }} />;
      default:
        return <FaExchangeAlt style={{ color: '#3498db' }} />;
    }
  };

  const getTransactionColor = (type) => {
    switch(type) {
      case 'credit':
        return '#27ae60';
      case 'debit':
        return '#e74c3c';
      case 'pending':
        return '#f39c12';
      default:
        return '#3498db';
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ 
        backgroundColor: '#3498db', 
        color: 'white', 
        padding: '30px', 
        borderRadius: '12px',
        marginBottom: '30px',
        backgroundImage: 'linear-gradient(135deg, #3498db 0%, #2980b9 100%)'
      }}>
        <h1 style={{ margin: 0, fontSize: '36px', display: 'flex', alignItems: 'center', gap: '15px' }}>
          <FaWallet /> My Wallet
        </h1>
        <p style={{ margin: '10px 0 0 0', fontSize: '18px', opacity: 0.9 }}>
          Manage your funds across all platforms
        </p>
      </div>

      {/* Wallet Cards */}
      <div className="row" style={{ marginBottom: '30px' }}>
        <div className="col-md-4 mb-4">
          <div style={{
            backgroundColor: 'white',
            padding: '25px',
            borderRadius: '12px',
            boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
            height: '100%',
            borderLeft: '4px solid #27ae60'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
              <div style={{
                width: '50px',
                height: '50px',
                backgroundColor: '#27ae6020',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <FaRupeeSign style={{ fontSize: '24px', color: '#27ae60' }} />
              </div>
              <div>
                <div style={{ fontSize: '14px', color: '#666' }}>Wallet Balance</div>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#2c3e50' }}>
                  ₹{wallet.balance}
                </div>
              </div>
            </div>
            <button
              onClick={() => setShowAddMoney(true)}
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: '#27ae60',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px'
              }}
            >
              <FaPlus /> Add Money
            </button>
          </div>
        </div>

        <div className="col-md-4 mb-4">
          <div style={{
            backgroundColor: 'white',
            padding: '25px',
            borderRadius: '12px',
            boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
            height: '100%',
            borderLeft: '4px solid #f39c12'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
              <div style={{
                width: '50px',
                height: '50px',
                backgroundColor: '#f39c1220',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <FaClock style={{ fontSize: '24px', color: '#f39c12' }} />
              </div>
              <div>
                <div style={{ fontSize: '14px', color: '#666' }}>Pending Cashback</div>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#2c3e50' }}>
                  ₹{wallet.pending}
                </div>
              </div>
            </div>
            <div style={{ fontSize: '12px', color: '#95a5a6' }}>
              Will be credited within 24 hours
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-4">
          <div style={{
            backgroundColor: 'white',
            padding: '25px',
            borderRadius: '12px',
            boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
            height: '100%',
            borderLeft: '4px solid #9b59b6'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
              <div style={{
                width: '50px',
                height: '50px',
                backgroundColor: '#9b59b620',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <FaWallet style={{ fontSize: '24px', color: '#9b59b6' }} />
              </div>
              <div>
                <div style={{ fontSize: '14px', color: '#666' }}>Total Balance</div>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#2c3e50' }}>
                  ₹{wallet.balance + wallet.pending}
                </div>
                <div style={{ fontSize: '12px', color: '#95a5a6' }}>
                  (Wallet + Pending)
                </div>
              </div>
            </div>
            <button
              onClick={() => setShowWithdraw(true)}
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: '#9b59b6',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px'
              }}
            >
              <FaArrowUp /> Withdraw Money
            </button>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{
        backgroundColor: 'white',
        padding: '25px',
        borderRadius: '12px',
        marginBottom: '30px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>Quick Actions</h3>
        <div className="row">
          <div className="col-md-3 mb-3">
            <button
              onClick={() => {
                setAmount('1000');
                setPaymentMethod('upi');
                setShowAddMoney(true);
              }}
              style={{
                width: '100%',
                padding: '15px',
                backgroundColor: '#e8f4f8',
                border: '2px solid #3498db',
                borderRadius: '8px',
                cursor: 'pointer',
                textAlign: 'center'
              }}
            >
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#3498db' }}>+₹1000</div>
              <div style={{ fontSize: '12px', color: '#666' }}>Quick Add</div>
            </button>
          </div>
          <div className="col-md-3 mb-3">
            <button
              onClick={() => {
                setAmount('2000');
                setPaymentMethod('card');
                setShowAddMoney(true);
              }}
              style={{
                width: '100%',
                padding: '15px',
                backgroundColor: '#fff4e6',
                border: '2px solid #f39c12',
                borderRadius: '8px',
                cursor: 'pointer',
                textAlign: 'center'
              }}
            >
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#f39c12' }}>+₹2000</div>
              <div style={{ fontSize: '12px', color: '#666' }}>Quick Add</div>
            </button>
          </div>
          <div className="col-md-3 mb-3">
            <button
              onClick={() => {
                setAmount('5000');
                setPaymentMethod('netbanking');
                setShowAddMoney(true);
              }}
              style={{
                width: '100%',
                padding: '15px',
                backgroundColor: '#f9e8ff',
                border: '2px solid #9b59b6',
                borderRadius: '8px',
                cursor: 'pointer',
                textAlign: 'center'
              }}
            >
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#9b59b6' }}>+₹5000</div>
              <div style={{ fontSize: '12px', color: '#666' }}>Quick Add</div>
            </button>
          </div>
          <div className="col-md-3 mb-3">
            <button
              onClick={() => setShowWithdraw(true)}
              style={{
                width: '100%',
                padding: '15px',
                backgroundColor: '#e8f8f4',
                border: '2px solid #27ae60',
                borderRadius: '8px',
                cursor: 'pointer',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <FaArrowUp style={{ fontSize: '20px', color: '#27ae60' }} />
              <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#27ae60' }}>Withdraw</div>
            </button>
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div style={{
        backgroundColor: 'white',
        padding: '25px',
        borderRadius: '12px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
          <h3 style={{ margin: 0, color: '#2c3e50', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FaHistory /> Transaction History
          </h3>
          <div style={{ fontSize: '14px', color: '#666' }}>
            {transactions.length} transactions
          </div>
        </div>

        {transactions.length > 0 ? (
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {transactions.map((transaction) => (
              <div
                key={transaction.id}
                style={{
                  padding: '15px',
                  borderBottom: '1px solid #eee',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8f9fa'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    backgroundColor: getTransactionColor(transaction.type) + '20',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {getTransactionIcon(transaction.type)}
                  </div>
                  <div>
                    <div style={{ fontWeight: '500', color: '#2c3e50' }}>
                      {transaction.description}
                    </div>
                    <div style={{ fontSize: '12px', color: '#95a5a6', marginTop: '2px' }}>
                      {transaction.date} • {transaction.source}
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{
                    fontSize: '18px',
                    fontWeight: 'bold',
                    color: getTransactionColor(transaction.type)
                  }}>
                    {transaction.type === 'credit' ? '+' : transaction.type === 'debit' ? '-' : ''}
                    ₹{transaction.amount}
                  </div>
                  <div style={{
                    fontSize: '12px',
                    color: transaction.status === 'completed' ? '#27ae60' : 
                           transaction.status === 'pending' ? '#f39c12' : '#e74c3c',
                    textTransform: 'capitalize'
                  }}>
                    {transaction.status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px', color: '#95a5a6' }}>
            <FaHistory style={{ fontSize: '48px', marginBottom: '15px' }} />
            <div>No transactions yet</div>
            <div style={{ fontSize: '14px', marginTop: '5px' }}>
              Start by adding money to your wallet
            </div>
          </div>
        )}
      </div>

      {/* Add Money Modal */}
      {showAddMoney && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '30px',
            maxWidth: '500px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
              <h3 style={{ margin: 0, color: '#2c3e50' }}>Add Money to Wallet</h3>
              <button
                onClick={() => setShowAddMoney(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  color: '#95a5a6',
                  cursor: 'pointer'
                }}
              >
                ×
              </button>
            </div>

            <div style={{ marginBottom: '25px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#333' }}>
                Amount (₹) *
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="1"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  fontSize: '16px'
                }}
                placeholder="Enter amount"
              />
              
              <div style={{ marginTop: '15px' }}>
                <div style={{ fontSize: '14px', color: '#666', marginBottom: '10px' }}>Quick Amounts</div>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  {quickAddAmounts.map(quickAmount => (
                    <button
                      key={quickAmount}
                      type="button"
                      onClick={() => setAmount(quickAmount.toString())}
                      style={{
                        padding: '10px 20px',
                        backgroundColor: amount === quickAmount.toString() ? '#3498db' : '#f8f9fa',
                        color: amount === quickAmount.toString() ? 'white' : '#333',
                        border: `1px solid ${amount === quickAmount.toString() ? '#3498db' : '#ddd'}`,
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '14px'
                      }}
                    >
                      ₹{quickAmount}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '25px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#333' }}>
                Payment Method *
              </label>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {['upi', 'card', 'netbanking', 'wallet'].map(method => (
                  <label key={method} style={{ flex: 1, minWidth: '100px', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method}
                      checked={paymentMethod === method}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      style={{ display: 'none' }}
                    />
                    <div style={{
                      padding: '12px',
                      border: `2px solid ${paymentMethod === method ? '#3498db' : '#ddd'}`,
                      borderRadius: '6px',
                      textAlign: 'center',
                      backgroundColor: paymentMethod === method ? '#e8f4f8' : 'white',
                      textTransform: 'uppercase',
                      fontSize: '14px'
                    }}>
                      {method}
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '15px' }}>
              <button
                type="button"
                onClick={() => setShowAddMoney(false)}
                style={{
                  flex: 1,
                  padding: '12px',
                  backgroundColor: 'transparent',
                  color: '#666',
                  border: '2px solid #ddd',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleAddMoney}
                style={{
                  flex: 1,
                  padding: '12px',
                  backgroundColor: '#27ae60',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                Add Money
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Withdraw Modal */}
      {showWithdraw && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '30px',
            maxWidth: '500px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
              <h3 style={{ margin: 0, color: '#2c3e50' }}>Withdraw Money</h3>
              <button
                onClick={() => setShowWithdraw(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  color: '#95a5a6',
                  cursor: 'pointer'
                }}
              >
                ×
              </button>
            </div>

            {/* Total Balance Info */}
            <div style={{
              backgroundColor: '#e8f4f8',
              padding: '20px',
              borderRadius: '8px',
              marginBottom: '25px',
              borderLeft: '3px solid #3498db'
            }}>
              <div style={{ fontSize: '14px', color: '#4a6fa5', fontWeight: 'bold', marginBottom: '10px' }}>
                Your Balances
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: '#666' }}>Wallet Balance:</span>
                <span style={{ fontWeight: 'bold', color: '#27ae60' }}>₹{wallet.balance}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: '#666' }}>Pending Cashback:</span>
                <span style={{ fontWeight: 'bold', color: '#f39c12' }}>₹{wallet.pending}</span>
              </div>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                paddingTop: '10px',
                borderTop: '1px solid #4a6fa550',
                fontSize: '16px',
                fontWeight: 'bold',
                color: '#2c3e50'
              }}>
                <span>Total Available:</span>
                <span style={{ color: '#9b59b6' }}>₹{wallet.balance + wallet.pending}</span>
              </div>
              <div style={{ 
                fontSize: '12px', 
                color: '#e74c3c',
                marginTop: '10px',
                padding: '8px',
                backgroundColor: '#fdeaea',
                borderRadius: '4px'
              }}>
                ⚠️ Note: Only ₹{wallet.balance} is available for immediate withdrawal. Pending cashback will be available within 24 hours.
              </div>
            </div>

            <div style={{ marginBottom: '25px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#333' }}>
                Amount to Withdraw (₹) *
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="100"
                max={wallet.balance}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  fontSize: '16px'
                }}
                placeholder={`Maximum available: ₹${wallet.balance}`}
              />
              <div style={{ fontSize: '12px', color: '#95a5a6', marginTop: '5px' }}>
                Minimum withdrawal: ₹100
              </div>
              {parseFloat(amount || 0) > wallet.balance && (
                <div style={{ 
                  marginTop: '10px', 
                  padding: '8px',
                  backgroundColor: '#fdeaea',
                  color: '#e74c3c',
                  borderRadius: '4px',
                  fontSize: '12px'
                }}>
                  ❌ Cannot withdraw more than available wallet balance (₹{wallet.balance})
                </div>
              )}
            </div>

            <div style={{ marginBottom: '25px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#333' }}>
                Withdraw to *
              </label>
              <select
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  fontSize: '16px',
                  backgroundColor: 'white'
                }}
              >
                <option value="">Select bank account</option>
                {wallet.linkedAccounts
                  .filter(account => account.type === 'bank')
                  .map(account => (
                    <option key={account.id} value={account.id}>
                      {account.bankName} - {account.accountNumber}
                    </option>
                  ))}
              </select>
              <div style={{ fontSize: '12px', color: '#95a5a6', marginTop: '5px' }}>
                Amount will be transferred within 3-5 business days
              </div>
            </div>

            <div style={{
              backgroundColor: '#fff4e6',
              padding: '15px',
              borderRadius: '8px',
              marginBottom: '25px'
            }}>
              <div style={{ fontSize: '14px', color: '#e67e22' }}>
                <strong>Note:</strong> Processing fee of ₹10 + GST applies on withdrawals below ₹1000
              </div>
            </div>

            <div style={{ display: 'flex', gap: '15px' }}>
              <button
                type="button"
                onClick={() => {
                  setShowWithdraw(false);
                  setAmount('');
                }}
                style={{
                  flex: 1,
                  padding: '12px',
                  backgroundColor: 'transparent',
                  color: '#666',
                  border: '2px solid #ddd',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleWithdraw}
                disabled={!amount || amount <= 0 || parseFloat(amount) > wallet.balance || parseFloat(amount) < 100}
                style={{
                  flex: 1,
                  padding: '12px',
                  backgroundColor: (!amount || amount <= 0 || parseFloat(amount) > wallet.balance || parseFloat(amount) < 100) ? '#95a5a6' : '#9b59b6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: (!amount || amount <= 0 || parseFloat(amount) > wallet.balance || parseFloat(amount) < 100) ? 'not-allowed' : 'pointer',
                  fontWeight: '600',
                  opacity: (!amount || amount <= 0 || parseFloat(amount) > wallet.balance || parseFloat(amount) < 100) ? 0.6 : 1
                }}
              >
                {parseFloat(amount || 0) > wallet.balance ? 'Exceeds Limit' : 'Withdraw'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Wallet;