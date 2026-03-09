import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Header from './components/Header';
import MobileSidebar from './components/MobileSidebar';
import Home from './pages/Home';
import Profile from './pages/Profile';
import MyEntries from './pages/MyEntries';
import LuckyDraws from './pages/LuckyDraws';
import ECB from './pages/ECB';
import Schemes from './pages/Schemes';
import Products from './pages/Products';
import Wallet from './pages/Wallet';
import SearchResults from './pages/SearchResults';
import { CartProvider } from './context/CartContext';  
import './App.css';
import 'bootstrap/dist/css/bootstrap.min.css'; 
import './styles.css';
import './index.css';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userData, setUserData] = useState(null);

  // Mock user database
  const [users, setUsers] = useState([
    {
      id: 1,
      phone: '1234567890',
      password: 'password123',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      gender: 'male'
    }
  ]);

  const handleLogin = (phone, password) => {
    const user = users.find(u => 
      u.phone === phone && u.password === password
    );
    
    if (user) {
      setIsLoggedIn(true);
      setUserData({
        name: `${user.firstName} ${user.lastName}`,
        phone: user.phone,
        email: user.email,
        gender: user.gender,
        firstName: user.firstName,
        lastName: user.lastName
      });
      return true;
    }
    return false;
  };

  const handleSignup = (userData) => {
    const existingUser = users.find(u => 
      u.phone === userData.phone || u.email === userData.email
    );
    
    if (existingUser) {
      return { success: false, message: 'Phone or email already exists' };
    }
    
    const newUser = {
      id: users.length + 1,
      ...userData
    };
    
    setUsers([...users, newUser]);
    return { success: true };
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserData(null);
    localStorage.removeItem('flh_cart');
    localStorage.removeItem('recentSearches');
    localStorage.removeItem('exploringProductId');
    localStorage.removeItem('exploringProductName');
    localStorage.removeItem('lastNavigatedSection');
  };

  const handleUpdateProfile = (updatedData) => {
    setUserData(prev => ({
      ...prev,
      ...updatedData,
      name: updatedData.name || prev.name,
      email: updatedData.email || prev.email,
      phone: updatedData.phone || prev.phone,
      gender: updatedData.gender || prev.gender,
      profileImage: updatedData.profileImage || prev.profileImage
    }));
  };

  return (
    <CartProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route 
              path="/login" 
              element={
                isLoggedIn ? 
                <Navigate to="/home" /> : 
                <Login onLogin={handleLogin} />
              } 
            />
            <Route 
              path="/signup" 
              element={
                isLoggedIn ? 
                <Navigate to="/home" /> : 
                <Signup onSignup={handleSignup} />
              } 
            />
            <Route 
              path="/*" 
              element={
                isLoggedIn ? 
                <DashboardLayout 
                  userData={userData} 
                  onLogout={handleLogout}
                  onUpdateProfile={handleUpdateProfile}
                /> : 
                <Navigate to="/login" />
              } 
            />
          </Routes>
        </div>
      </Router>
    </CartProvider>
  );
}

// Dashboard Layout Component - SIMPLIFIED
const DashboardLayout = ({ userData, onLogout, onUpdateProfile }) => {
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  const navigate = useNavigate();

  return (
    <div style={{ 
      minHeight: '100vh',
      backgroundColor: '#f5f5f5'
    }}>
      {/* Mobile Sidebar - Shown when hamburger is clicked */}
      <MobileSidebar 
        showMobileSidebar={showMobileSidebar}
        setShowMobileSidebar={setShowMobileSidebar}
        userData={userData}
        onLogout={onLogout}
        navigate={navigate}
      />

      {/* Header - Always shows hamburger icon */}
      <Header 
        userData={userData} 
        onLogout={onLogout}
        showMobileSidebar={showMobileSidebar}
        setShowMobileSidebar={setShowMobileSidebar}
      />
      
      {/* Page Content */}
      <div style={{ 
        padding: '20px', 
        marginTop: '100px',
        minHeight: 'calc(100vh - 140px)'
      }}>
        <Routes>
          <Route path="/home" element={<Home userData={userData} />} />
          <Route path="/profile" element={<Profile userData={userData} onUpdateProfile={onUpdateProfile} />} />
          <Route path="/my-entries" element={<MyEntries userData={userData} />} />
          <Route path="/lucky-draws" element={<LuckyDraws />} />
          <Route path="/ecb" element={<ECB />} />
          <Route path="/schemes" element={<Schemes />} />
          <Route path="/products" element={<Products />} />
          <Route path="/wallet" element={<Wallet />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/search-results" element={<SearchResults />} />
          <Route path="/" element={<Navigate to="/home" />} />
        </Routes>
      </div>
    </div>
  );
};

export default App;
