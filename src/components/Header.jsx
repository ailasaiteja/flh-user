import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const Header = ({ 
  userData, 
  onLogout, 
  showMobileSidebar, 
  setShowMobileSidebar 
}) => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showWalletDropdown, setShowWalletDropdown] = useState(false);
  const [walletBalance, setWalletBalance] = useState(0);
  const { cartCount } = useCart();

  // Fetch ONLY wallet balance from API
  useEffect(() => {
    const fetchWalletBalance = async () => {
      try {
        // In real app, fetch ONLY wallet balance from your API
        // Example API call:
        // const response = await fetch('/api/wallet/balance');
        // const data = await response.json();
        // setWalletBalance(data.walletBalance);
        
        // For demo, using localStorage
        const savedBalance = localStorage.getItem('walletBalance');
        if (savedBalance) {
          setWalletBalance(parseFloat(savedBalance));
        } else {
          // Initial demo balance
          setWalletBalance(27200);
          localStorage.setItem('walletBalance', '27200');
        }
      } catch (error) {
        console.error('Error fetching wallet balance:', error);
      }
    };
    fetchWalletBalance();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      console.log('Searching for:', searchQuery);
      
      const searchEvent = new CustomEvent('global-search', {
        detail: {
          query: searchQuery,
          timestamp: new Date().toISOString()
        }
      });
      window.dispatchEvent(searchEvent);
      
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  const handleAddMoney = (amount) => {
    // Add money ONLY to wallet balance
    const newBalance = walletBalance + amount;
    setWalletBalance(newBalance);
    
    // Save ONLY wallet balance
    localStorage.setItem('walletBalance', newBalance.toString());
    
    // Dispatch event for other components
    const walletUpdateEvent = new CustomEvent('wallet-update', {
      detail: { balance: newBalance }
    });
    window.dispatchEvent(walletUpdateEvent);
    
    alert(`₹${amount.toLocaleString('en-IN')} added to your wallet! New balance: ₹${newBalance.toLocaleString('en-IN')}`);
    setShowWalletDropdown(false);
  };

  // Format number with commas (Indian numbering system) - ONLY for wallet balance
  const formatNumber = (num) => {
    return num.toLocaleString('en-IN');
  };

  // Mock notification data
  const notifications = [
    { 
      id: 1, 
      message: '🎯 Lucky Draw: Win iPhone 15 Pro!', 
      description: 'New lucky draw available. Participate now!',
      time: '10 min ago', 
      read: false,
      type: 'lucky-draw'
    },
    { 
      id: 2, 
      message: '🏆 ECB Schemes: Get 20% Bonus', 
      description: 'Special ECB scheme for premium members',
      time: '1 hour ago', 
      read: false,
      type: 'ecb-scheme'
    },
    { 
      id: 3, 
      message: '📦 Product Update: New Arrivals', 
      description: 'Check out our latest product collection',
      time: '2 hours ago', 
      read: true,
      type: 'product'
    },
    { 
      id: 4, 
      message: '💰 Wallet: Top-up Successful', 
      description: '₹500 added to your wallet',
      time: '3 hours ago', 
      read: true,
      type: 'wallet'
    },
  ];

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <>
      <header style={{
        backgroundColor: '#c22b2b',
        padding: '15px 30px',
        height: '100px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000
      }}>
        {/* Left Side: Hamburger Icon and Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <button
            onClick={() => setShowMobileSidebar(!showMobileSidebar)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '24px',
              color: 'white',
              width: '40px',
              height: '40px',
              borderRadius: '4px',
              transition: 'background-color 0.3s'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.2)'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
            aria-label="Toggle Menu"
          >
            ☰
          </button>

          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div>
              <img 
                src="logo.png" 
                alt="FLH Logo" 
                style={{ width: '150px', height: '100px', cursor: 'pointer' }}
                onClick={() => navigate('/home')}
              />
            </div>
          </div>
        </div>

        {/* Center: Search Bar */}
        <form 
          onSubmit={handleSearch} 
          style={{ 
            flex: 1, 
            maxWidth: '600px',
            margin: '0 20px'
          }}
        >
          <div className="input-group">
            <input
              type="text"
              className="form-control"
              placeholder="Search products, lucky draws, schemes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ 
                padding: '12px 20px',
                borderRadius: '25px 0 0 25px',
                fontSize: '15px'
              }}
            />
            <button 
              className="btn btn-primary" 
              type="submit"
              style={{ 
                borderRadius: '0 25px 25px 0',
                padding: '12px 25px',
                backgroundColor: 'white',
                borderColor: 'white',
                color: '#c22b2b',
                fontWeight: 'bold'
              }}
            >
              <i className="bi bi-search"></i> Search
            </button>
          </div>
        </form>

        {/* Right Side Icons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '25px' }}>
          
          {/* Wallet Icon with Dropdown */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setShowWalletDropdown(!showWalletDropdown)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '8px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '4px',
                transition: 'transform 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
              aria-label="My Wallet"
            >
              <span style={{ fontSize: '28px', color: 'white' }}>
                💰
              </span>
              <span style={{ 
                fontSize: '12px', 
                color: 'white',
                fontWeight: '500'
              }}>
                My Wallet
              </span>
            </button>

            {/* Wallet Dropdown - Shows ONLY wallet balance */}
            {showWalletDropdown && (
              <div style={{
                position: 'absolute',
                right: 0,
                top: '70px',
                backgroundColor: 'white',
                boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                borderRadius: '12px',
                width: '320px',
                zIndex: 1001,
                overflow: 'hidden'
              }}>
                {/* Header */}
                <div style={{ 
                  padding: '20px',
                  backgroundColor: '#f8f9fa',
                  borderBottom: '1px solid #e0e0e0'
                }}>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    marginBottom: '15px'
                  }}>
                    <div>
                      <div style={{ 
                        fontSize: '14px', 
                        color: '#131212',
                        marginBottom: '4px',
                        fontWeight: '500'
                      }}>
                        My Wallet
                      </div>
                      <div style={{ 
                        fontSize: '12px', 
                        color: '#666'
                      }}>
                        Real-time wallet balance
                      </div>
                    </div>
                  </div>
                  
                  {/* Wallet Balance Display - ONLY shows wallet balance */}
                  <div style={{ 
                    backgroundColor: 'white',
                    borderRadius: '10px',
                    padding: '15px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                    border: '1px solid #e0e0e0'
                  }}>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '10px'
                    }}>
                      <div style={{ fontSize: '14px', color: '#333', fontWeight: '500' }}>
                        Wallet Balance
                      </div>
                      <button 
                        onClick={() => {
                          const amount = prompt('Enter amount to add to wallet:');
                          if (amount && !isNaN(amount) && amount > 0) {
                            handleAddMoney(parseFloat(amount));
                          }
                        }}
                        style={{
                          padding: '6px 15px',
                          backgroundColor: '#c22b2b',
                          color: 'white',
                          border: 'none',
                          borderRadius: '20px',
                          cursor: 'pointer',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#a82222'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#c22b2b'}
                      >
                        Add Money
                      </button>
                    </div>
                    
                    {/* Displaying ONLY wallet balance */}
                    <div style={{ 
                      fontSize: '28px', 
                      fontWeight: 'bold',
                      color: '#28a745',
                      marginBottom: '5px',
                      textAlign: 'center',
                      padding: '10px 0'
                    }}>
                      ₹{formatNumber(walletBalance)}
                    </div>
                    
                    <div style={{ 
                      fontSize: '12px', 
                      color: '#666',
                      textAlign: 'center'
                    }}>
                      Available for purchases, lucky draws & schemes
                    </div>
                  </div>
                </div>
                
                {/* Quick Add Options - Adds ONLY to wallet */}
                
              </div>
            )}
          </div>

          {/* Notification Icon */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '8px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '4px',
                transition: 'transform 0.2s',
                position: 'relative'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
              aria-label="Notifications"
            >
              <span style={{ fontSize: '28px', color: 'white', position: 'relative' }}>
                🔔
                {unreadCount > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '-5px',
                    right: '-5px',
                    backgroundColor: '#ffcc00',
                    color: '#333',
                    borderRadius: '50%',
                    width: '20px',
                    height: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '11px',
                    fontWeight: 'bold',
                    border: '2px solid #c22b2b'
                  }}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </span>
              <span style={{ 
                fontSize: '12px', 
                color: 'white',
                fontWeight: '500'
              }}>
                Notifications
              </span>
            </button>

            {/* Notification Dropdown */}
            {showNotifications && (
              <div style={{
                position: 'absolute',
                right: 0,
                top: '70px',
                backgroundColor: 'white',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                borderRadius: '8px',
                width: '350px',
                maxHeight: '400px',
                overflowY: 'auto',
                zIndex: 1001
              }}>
                <div style={{ 
                  padding: '15px 20px',
                  borderBottom: '1px solid #eee',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <h6 style={{ margin: 0, fontWeight: 'bold', fontSize: '16px' }}>Notifications</h6>
                  <button 
                    onClick={() => alert('All notifications marked as read')}
                    style={{ 
                      background: 'none',
                      border: 'none',
                      color: '#c22b2b',
                      fontSize: '12px',
                      cursor: 'pointer',
                      padding: '4px 8px'
                    }}
                  >
                    Mark all as read
                  </button>
                </div>
                
                <div style={{ padding: '10px 0' }}>
                  {notifications.length > 0 ? (
                    notifications.map(notification => (
                      <div 
                        key={notification.id}
                        style={{
                          padding: '12px 20px',
                          borderBottom: '1px solid #f5f5f5',
                          cursor: 'pointer',
                          backgroundColor: notification.read ? 'white' : '#f9f9ff'
                        }}
                      >
                        <div style={{ fontWeight: notification.read ? 'normal' : 'bold', color: '#333' }}>
                          {notification.message}
                        </div>
                        <div style={{ fontSize: '13px', color: '#666', marginTop: '4px' }}>
                          {notification.description}
                        </div>
                        <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                          {notification.time}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div style={{ 
                      padding: '30px 20px', 
                      textAlign: 'center',
                      color: '#999'
                    }}>
                      No notifications
                    </div>
                  )}
                </div>

                <div style={{ 
                  padding: '15px 20px',
                  borderTop: '1px solid #eee',
                  textAlign: 'center'
                }}>
                  <button 
                    onClick={() => navigate('/notifications')}
                    style={{ 
                      background: 'none',
                      border: 'none',
                      color: '#c22b2b',
                      fontSize: '14px',
                      cursor: 'pointer',
                      fontWeight: '500'
                    }}
                  >
                    View All Notifications
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Profile Icon */}
          <div style={{ position: 'relative' }}>
            <div 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '10px',
                cursor: 'pointer'
              }}
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
            >
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: 'white', fontSize: '14px', fontWeight: 'bold' }}>
                  Hello, {userData?.name?.split(' ')[0] || 'User'}
                </div>
                <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '12px' }}>
                  Welcome back!
                </div>
              </div>
              
              <div style={{
                width: '45px',
                height: '45px',
                borderRadius: '50%',
                backgroundColor: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#c22b2b',
                fontSize: '20px',
                fontWeight: 'bold'
              }}>
                {userData?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
            </div>

            {showProfileDropdown && (
              <div style={{
                position: 'absolute',
                right: 0,
                top: '60px',
                backgroundColor: 'white',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                borderRadius: '8px',
                minWidth: '250px',
                zIndex: 1001
              }}>
                <div style={{ padding: '20px', borderBottom: '1px solid #eee' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{
                      width: '60px',
                      height: '60px',
                      borderRadius: '50%',
                      backgroundColor: '#c22b2b',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: '24px',
                      fontWeight: 'bold'
                    }}>
                      {userData?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div>
                      <h6 style={{ margin: 0, fontWeight: 'bold' }}>{userData?.name}</h6>
                      <p style={{ margin: '5px 0 0 0', color: '#666', fontSize: '14px' }}>
                        {userData?.phone}
                      </p>
                      {/* Optional: Show wallet balance in profile */}
                    </div>
                  </div>
                </div>
                
                <div style={{ padding: '10px 0' }}>
                  <button 
                    onClick={() => {
                      navigate('/profile');
                      setShowProfileDropdown(false);
                    }}
                    style={{ 
                      padding: '10px 20px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      width: '100%',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '15px',
                      textAlign: 'left',
                      color: '#333'
                    }}
                  >
                    <span>👤</span> Profile
                  </button>
                  
                  <button 
                    onClick={() => {
                      onLogout();
                      setShowProfileDropdown(false);
                    }}
                    style={{ 
                      padding: '10px 20px', 
                      color: '#dc3545',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      width: '100%',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '15px',
                      textAlign: 'left'
                    }}
                  >
                    <span>🚪</span> Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Close dropdowns when clicking outside */}
      {(showProfileDropdown || showNotifications || showWalletDropdown) && (
        <div
          onClick={() => {
            setShowProfileDropdown(false);
            setShowNotifications(false);
            setShowWalletDropdown(false);
          }}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 999
          }}
        />
      )}
    </>
  );
};

export default Header;