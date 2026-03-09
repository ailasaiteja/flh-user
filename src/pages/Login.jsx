import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const Login = ({ onLogin }) => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    
    // Manual validation
    if (!phone.trim()) {
      setError('Phone number is required');
      return;
    }
    
    if (!password.trim()) {
      setError('Password is required');
      return;
    }
    
    // Phone number validation (10 digits)
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(phone)) {
      setError('Please enter a valid 10-digit phone number');
      return;
    }
    
    setIsLoading(true);
    
    // Simulate API call delay
    setTimeout(() => {
      const success = onLogin(phone, password);
      
      if (success) {
        navigate('/home');
      } else {
        setError('Invalid phone number or password');
      }
      
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      backgroundColor: '#f8f9fa'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '450px',
        backgroundColor: 'white',
        borderRadius: '12px',
        boxShadow: '0 10px 40px rgba(211, 205, 205, 0.1)',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          backgroundColor: "#dc3545",
          padding: '30px',
          textAlign: 'center'
        }}>
          <h2 style={{ 
            color: 'white', 
            margin: 0,
            fontWeight: '600',
            fontSize: '28px'
          }}>
            FLH
          </h2>
          <p style={{ 
            color: 'rgba(255,255,255,0.8)', 
            margin: '10px 0 0 0',
            fontSize: '14px'
          }}>
          </p>
        </div>
        
        {/* Login Form */}
        <div style={{ padding: '40px' }}>
          {error && (
            <div style={{
              backgroundColor: '#f8d7da',
              color: '#721c24',
              padding: '12px 16px',
              borderRadius: '6px',
              marginBottom: '20px',
              fontSize: '14px',
              border: '1px solid #f5c6cb'
            }}>
              {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            {/* Phone Number */}
            <div style={{ marginBottom: '25px', }}>
              <label style={{
                display: 'block',
                marginBottom: '8px',
                color: '#333',
                fontWeight: '500',
                fontSize: '14px',
                textAlign: 'left'     
              }}>
                Phone Number
              </label>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{
                  padding: '12px 15px',
                  backgroundColor: '#f8f9fa',
                  border: '1px solid #ddd',
                  borderRight: 'none',
                  borderTopLeftRadius: '6px',
                  borderBottomLeftRadius: '6px',
                  color: '#0a0a0a',
                  fontSize: '14px'
                }}>
                  +91
                </div>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="Enter 10-digit phone number"
                  style={{
                    width: '100%',
                    padding: '12px 15px',
                    border: '1px solid #ddd',
                    backgroundColor: 'white',
                    color:'black',
                    borderLeft: 'none',
                    borderTopRightRadius: '6px',
                    borderBottomRightRadius: '6px',
                    fontSize: '15px',
                    outline: 'none',
                    transition: 'border-color 0.3s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#4a6fa5'}
                  onBlur={(e) => e.target.style.borderColor = '#ddd'}
                  maxLength="10"
                  required
                />
              </div>
            </div>
            
            {/* Password */}
            <div style={{ marginBottom: '30px' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '8px',
               
              }}>
                <label style={{
                  color: '#333',
                  fontWeight: '500',
                  fontSize: '14px'
                }}>
                  Password
                </label>
                <Link 
                  to="/forgot-password" 
                  style={{
                    color: '#4a6fa5',
                    fontSize: '13px',
                    textDecoration: 'none',
                  }}
                >
                  Forgot Password?
                </Link>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                style={{
                  backgroundColor: 'white',
                  color: 'black',
                  width: '100%',
                  padding: '12px 15px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  fontSize: '15px',
                  outline: 'none',
                  transition: 'border-color 0.3s',
                
                }}
                onFocus={(e) => e.target.style.borderColor = '#4a6fa5'}
                onBlur={(e) => e.target.style.borderColor = '#ddd'}
                required
              />
            </div>
            
            {/* Login Button */}
            <button
              type="submit"
              disabled={isLoading}
              style={{
                width: '100%',
                padding: '14px',
                backgroundColor: isLoading ? '#7a9bc5' : '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                transition: 'background-color 0.3s',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '10px'
              }}
            >
              {isLoading ? (
                <>
                  <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                  Logging in...
                </>
              ) : (
                'Login'
              )}
            </button>
          </form>
          
          {/* Signup Link */}
          <div style={{
            textAlign: 'center',
            marginTop: '30px',
            paddingTop: '20px',
            borderTop: '1px solid #eee'
          }}>
            <p style={{ color: '#666', margin: 0, fontSize: '14px' }}>
              Don't have an account?{' '}
              <Link 
                to="/signup" 
                style={{
                  color: '#4a6fa5',
                  fontWeight: '600',
                  textDecoration: 'none'
                }}
              >
                Sign up
              </Link>
            </p>
          </div>
        </div>
        
        {/* Footer */}
        <div style={{
          backgroundColor: '#f8f9fa',
          padding: '20px',
          textAlign: 'center',
          borderTop: '1px solid #eee'
        }}>
          <p style={{ 
            color: '#999', 
            margin: 0,
            fontSize: '12px'
          }}>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
