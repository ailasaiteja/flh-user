import React from 'react';
import { useLocation } from 'react-router-dom';

const MobileSidebar = ({ showMobileSidebar, setShowMobileSidebar, userData, onLogout, navigate }) => {
  const location = useLocation();

  const menuItems = [
    { path: '/home', icon: '🏠', label: 'Home' },
    { path: '/lucky-draws', icon: '🎰', label: 'My Electronic Lucky Product' },
    { path: '/ecb', icon: '🏦', label: 'My ECB' },
    { path: '/schemes', icon: '📜', label: 'My Schemes' },
    { path: '/products', icon: '🛍️', label: 'Products' },
    { path: '/my-entries', icon: '📋', label: 'My Entries' },
    {path: '/wallet', icon: '💰', label: 'My Wallet' }, 
  ];

  const handleMobileLinkClick = (path) => {
    navigate(path);
    setShowMobileSidebar(false);
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: showMobileSidebar ? '0' : '-300px',
        width: '280px',
        height: '100vh',
        backgroundColor: '#a78743',
        color: 'white',
        zIndex: 1000,
        transition: 'left 0.3s ease',
        boxShadow: '2px 0 10px rgba(0,0,0,0.3)',
        display: 'flex',
        flexDirection: 'column',
        overflowY: 'auto'
      }}
    >
      {/* Sidebar Header */}
      <div style={{
        padding: '25px 20px',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        backgroundColor: '#8b6f2c',
        position: 'relative'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{
            width: '50px',
            height: '50px',
            borderRadius: '50%',
            backgroundColor: '#c22b2b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px',
            fontWeight: 'bold'
          }}>
            {userData?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div>
            <h4 style={{ margin: 0, fontSize: '18px', color: 'white' }}>
              {userData?.name?.split(' ')[0] || 'User'}
            </h4>
            <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: 'rgba(255,255,255,0.7)' }}>
              {userData?.phone || 'User'}
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowMobileSidebar(false)}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            background: 'none',
            border: 'none',
            color: 'rgba(255,255,255,0.7)',
            fontSize: '24px',
            cursor: 'pointer',
            width: '30px',
            height: '30px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '50%',
            transition: 'all 0.3s'
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = 'rgba(255,255,255,0.1)';
            e.target.style.color = 'white';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = 'transparent';
            e.target.style.color = 'rgba(255,255,255,0.7)';
          }}
        >
          ✕
        </button>
      </div>

      {/* Menu Items */}
      <nav style={{ padding: '20px 0', flex: 1 }}>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {menuItems.map((item) => (
            <li key={item.path}>
              <button
                onClick={() => handleMobileLinkClick(item.path)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '15px 25px',
                  color: location.pathname === item.path ? '#ffffff' : 'rgba(255,255,255,0.8)',
                  backgroundColor: location.pathname === item.path ? '#8b6f2c' : 'transparent',
                  border: 'none',
                  width: '100%',
                  textAlign: 'left',
                  cursor: 'pointer',
                  borderLeft: location.pathname === item.path ? '4px solid #c22b2b' : '4px solid transparent',
                  transition: 'all 0.3s ease',
                  fontSize: '15px',
                  fontWeight: location.pathname === item.path ? '600' : '400'
                }}
              >
                <span style={{ 
                  fontSize: '20px', 
                  marginRight: '15px', 
                  width: '24px', 
                  textAlign: 'center'
                }}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Logout Button */}
      <div style={{ padding: '20px' }}>
        <button
          onClick={onLogout}
          style={{
            width: '100%',
            padding: '12px',
            backgroundColor: '#c22b2b',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            fontSize: '16px',
            fontWeight: '500',
            transition: 'background-color 0.3s ease'
          }}
          onMouseEnter={(e) => e.target.style.backgroundColor = '#a81c1c'}
          onMouseLeave={(e) => e.target.style.backgroundColor = '#c22b2b'}
        >
          <span style={{ fontSize: '18px' }}></span>
          Logout
        </button>
      </div>
    </div>
  );
};

export default MobileSidebar;