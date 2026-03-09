import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const Signup = ({ onSignup }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    gender: '',
    password: '',
    confirmPassword: ''
  });
  
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'phone') {
      // Allow only numbers and limit to 10 digits
      const numbersOnly = value.replace(/\D/g, '').slice(0, 10);
      setFormData({
        ...formData,
        [name]: numbersOnly
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    // First Name validation
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    } else if (formData.firstName.length < 2) {
      newErrors.firstName = 'First name must be at least 2 characters';
    }
    
    // Last Name validation
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    // Phone validation
    const phoneRegex = /^\d{10}$/;
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!phoneRegex.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid 10-digit phone number';
    }
    
    // Gender validation
    if (!formData.gender) {
      newErrors.gender = 'Please select gender';
    }
    
    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      newErrors.password = 'Password must contain uppercase, lowercase, and numbers';
    }
    
    // Confirm Password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrors({});
    setSuccessMessage('');
    
    const validationErrors = validateForm();
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    setIsLoading(true);
    
    // Prepare user data for signup
    const userData = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim(),
      phone: formData.phone,
      gender: formData.gender,
      password: formData.password
    };
    
    // Simulate API call delay
    setTimeout(() => {
      const result = onSignup(userData);
      
      if (result.success) {
        setSuccessMessage('Account created successfully! Redirecting to login...');
        
        // Clear form
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          gender: '',
          password: '',
          confirmPassword: ''
        });
        
        // Redirect to login after 2 seconds
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else {
        setErrors({ general: result.message || 'Signup failed. Please try again.' });
      }
      
      setIsLoading(false);
    }, 1500);
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      backgroundColor: '#f8f9fa',
      padding: '20px'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '800px',
        backgroundColor: 'white',
        borderRadius: '12px',
        boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          backgroundColor: '#dc3545',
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
        
        {/* Signup Form */}
        <div style={{ padding: '40px' }}>
          {errors.general && (
            <div style={{
              backgroundColor: '#f8d7da',
              color: '#721c24',
              padding: '12px 16px',
              borderRadius: '6px',
              marginBottom: '20px',
              fontSize: '14px',
              border: '1px solid #f5c6cb'
            }}>
              {errors.general}
            </div>
          )}
          
          {successMessage && (
            <div style={{
              backgroundColor: '#d4edda',
              color: '#155724',
              padding: '12px 16px',
              borderRadius: '6px',
              marginBottom: '20px',
              fontSize: '14px',
              border: '1px solid #c3e6cb'
            }}>
              {successMessage}
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            <div className="row">
              {/* First Name */}
              <div className="col-md-6 mb-3 ">
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  color: '#333',
                  fontWeight: '500',
                  fontSize: '14px',
                  textAlign: 'left'
                }}>
                  First Name *
                </label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="Enter first name"
                  style={{
                    width: '100%',
                    padding: '12px 15px',
                    border: `1px solid ${errors.firstName ? '#dc3545' : '#ddd'}`,
                    borderRadius: '6px',
                    fontSize: '15px',
                    outline: 'none',
                    transition: 'border-color 0.3s',
                    color: 'black',
                    backgroundColor: 'white'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#4a6fa5'}
                  onBlur={(e) => e.target.style.borderColor = errors.firstName ? '#dc3545' : '#ddd'}
                />
                {errors.firstName && (
                  <span style={{
                    color: '#dc3545',
                    fontSize: '13px',
                    marginTop: '5px',
                    display: 'block'
                  }}>
                    {errors.firstName}
                  </span>
                )}
              </div>
              
              {/* Last Name */}
              <div className="col-md-6 mb-3">
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  color: '#333',
                  fontWeight: '500',
                  fontSize: '14px',
                  textAlign: 'left'
                }}>
                  Last Name *
                </label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Enter last name"
                  style={{
                    width: '100%',
                    padding: '12px 15px',
                    border: `1px solid ${errors.lastName ? '#dc3545' : '#ddd'}`,
                    borderRadius: '6px',
                    fontSize: '15px',
                    outline: 'none',
                    transition: 'border-color 0.3s',
                    color: 'black',
                    backgroundColor: 'white'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#4a6fa5'}
                  onBlur={(e) => e.target.style.borderColor = errors.lastName ? '#dc3545' : '#ddd'}
                />
                {errors.lastName && (
                  <span style={{
                    color: '#dc3545',
                    fontSize: '13px',
                    marginTop: '5px',
                    display: 'block'
                  }}>
                    {errors.lastName}
                  </span>
                )}
              </div>
              
              {/* Email */}
              <div className="col-md-6 mb-3">
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  color: '#333',
                  fontWeight: '500',
                  fontSize: '14px',
                  textAlign: 'left'
                }}>
                  Email Address *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter email address"
                  style={{
                    width: '100%',
                    padding: '12px 15px',
                    border: `1px solid ${errors.email ? '#dc3545' : '#ddd'}`,
                    borderRadius: '6px',
                    fontSize: '15px',
                    outline: 'none',
                    transition: 'border-color 0.3s',
                    color: 'black',
                    backgroundColor: 'white'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#4a6fa5'}
                  onBlur={(e) => e.target.style.borderColor = errors.email ? '#dc3545' : '#ddd'}
                />
                {errors.email && (
                  <span style={{
                    color: '#dc3545',
                    fontSize: '13px',
                    marginTop: '5px',
                    display: 'block'
                  }}>
                    {errors.email}
                  </span>
                )}
              </div>
              
              {/* Phone Number */}
              <div className="col-md-6 mb-3">
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  color: '#333',
                  fontWeight: '500',
                  fontSize: '14px',
                  textAlign: 'left'
                }}>
                  Phone Number *
                </label>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{
                    padding: '12px 15px',
                    backgroundColor: '#f8f9fa',
                    border: `1px solid ${errors.phone ? '#dc3545' : '#ddd'}`,
                    borderRight: 'none',
                    borderTopLeftRadius: '6px',
                    borderBottomLeftRadius: '6px',
                    color: '#666',
                    fontSize: '14px'  
                  }}>
                    +91
                  </div>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter 10-digit phone number"
                    style={{
                      width: '100%',
                      padding: '12px 15px',
                      border: `1px solid ${errors.phone ? '#dc3545' : '#ddd'}`,
                      borderLeft: 'none',
                      borderTopRightRadius: '6px',
                      borderBottomRightRadius: '6px',
                      fontSize: '15px',
                      outline: 'none',
                      transition: 'border-color 0.3s',
                      color: 'black',
                      backgroundColor: 'white'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#4a6fa5'}
                    onBlur={(e) => e.target.style.borderColor = errors.phone ? '#dc3545' : '#ddd'}
                    maxLength="10"
                  />
                </div>
                {errors.phone && (
                  <span style={{
                    color: '#dc3545',
                    fontSize: '13px',
                    marginTop: '5px',
                    display: 'block'
                  }}>
                    {errors.phone}
                  </span>
                )}
              </div>
              
              {/* Gender */}
              <div className="col-md-6 mb-3">
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  color: '#333',
                  fontWeight: '500',
                  fontSize: '14px',
                  textAlign: 'left'
                }}>
                  Gender *
                </label>
                <div style={{ display: 'flex', gap: '20px', marginTop: '8px' }}>
                  {['male', 'female', 'other'].map((gender) => (
                    <label key={gender} style={{
                      display: 'flex',
                      alignItems: 'center',
                      cursor: 'pointer',
                      fontSize: '15px',
                      color: '#333'
                    }}>
                      <input
                        type="radio"
                        name="gender"
                        value={gender}
                        checked={formData.gender === gender}
                        onChange={handleChange}
                        style={{
                          marginRight: '8px',
                          accentColor: '#4a6fa5'

                        }}
                      />
                      {gender.charAt(0).toUpperCase() + gender.slice(1)}
                    </label>
                  ))}
                </div>
                {errors.gender && (
                  <span style={{
                    color: '#dc3545',
                    fontSize: '13px',
                    marginTop: '5px',
                    display: 'block'
                  }}>
                    {errors.gender}
                  </span>
                )}
              </div>
              
              {/* Password */}
              <div className="col-md-6 mb-3">
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  color: '#333',
                  fontWeight: '500',
                  fontSize: '14px',
                  textAlign: 'left'
                }}>
                  Password *
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create password"
                  style={{
                    width: '100%',
                    padding: '12px 15px',
                    border: `1px solid ${errors.password ? '#dc3545' : '#ddd'}`,
                    borderRadius: '6px',
                    fontSize: '15px',
                    outline: 'none',
                    transition: 'border-color 0.3s',
                    color: 'black',
                    backgroundColor: 'white'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#4a6fa5'}
                  onBlur={(e) => e.target.style.borderColor = errors.password ? '#dc3545' : '#ddd'}
                />
                {errors.password && (
                  <span style={{
                    color: '#dc3545',
                    fontSize: '13px',
                    marginTop: '5px',
                    display: 'block'
                  }}>
                    {errors.password}
                  </span>
                )}
                <div style={{
                  fontSize: '12px',
                  color: '#666',
                  marginTop: '5px'
                }}>
                </div>
              </div>
              
              {/* Confirm Password */}
              <div className="col-md-6 mb-3">
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  color: '#333',
                  fontWeight: '500',
                  fontSize: '14px',
                  textAlign: 'left'
                }}>
                  Confirm Password *
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm password"
                  style={{
                    width: '100%',
                    padding: '12px 15px',
                    border: `1px solid ${errors.confirmPassword ? '#dc3545' : '#ddd'}`,
                    borderRadius: '6px',
                    fontSize: '15px',
                    outline: 'none',
                    transition: 'border-color 0.3s',
                    color: 'black',
                    backgroundColor: 'white'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#4a6fa5'}
                  onBlur={(e) => e.target.style.borderColor = errors.confirmPassword ? '#dc3545' : '#ddd'}
                />
                {errors.confirmPassword && (
                  <span style={{
                    color: '#dc3545',
                    fontSize: '13px',
                    marginTop: '5px',
                    display: 'block'
                  }}>
                    {errors.confirmPassword}
                  </span>
                )}
              </div>
            </div>
            
            {/* Terms and Conditions */}
            <div style={{ marginBottom: '25px' }}>
              <label style={{
                display: 'flex',
                alignItems: 'flex-start',
                cursor: 'pointer',
                fontSize: '14px',
                color: '#666',
                lineHeight: '1.5'
              }}>
                <input
                  type="checkbox"
                  style={{
                    marginRight: '10px',
                    marginTop: '3px',
                    accentColor: '#4a6fa5',
                  }}
                  required
                />
                I agree to the{' '}
                <Link to="/terms" style={{ color: '#4a6fa5', margin: '0 4px' }}>
                  Terms and Conditions
                </Link>{' '}
                and{' '}
                <Link to="/privacy" style={{ color: '#4a6fa5', margin: '0 4px' }}>
                  Privacy Policy
                </Link>
              </label>
            </div>
            
            {/* Signup Button */}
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
                    Signing up...
                </>
              ) : (
                'Sign Up'
              )}
            </button>
          </form>
          
          {/* Login Link */}
          <div style={{
            textAlign: 'center',
            marginTop: '30px',
            paddingTop: '20px',
            borderTop: '1px solid #eee'
          }}>
            <p style={{ color: '#666', margin: 0, fontSize: '14px' }}>
              Already have an account?{' '}
              <Link 
                to="/login" 
                style={{
                  color: '#4a6fa5',
                  fontWeight: '600',
                  textDecoration: 'none'
                }}
              >
                Login here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;