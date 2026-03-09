import React, { useState, useEffect, useRef } from 'react';

const Profile = ({ userData, onUpdateProfile }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('profile'); // 'profile', 'security', 'appearance'
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    gender: ''
  });
  
  // Password change state
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  // Appearance state
  const [appearanceSettings, setAppearanceSettings] = useState({
    theme: 'light', // 'light' or 'dark'
    fontSize: 'medium', // 'small', 'medium', 'large'
    notifications: true
  });
  
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [passwordErrors, setPasswordErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const fileInputRef = useRef(null);

  // Initialize form data with user data
  useEffect(() => {
    if (userData) {
      const names = userData.name ? userData.name.split(' ') : ['', ''];
      setFormData({
        firstName: names[0] || '',
        lastName: names[1] || '',
        email: userData.email || '',
        phone: userData.phone || '',
        gender: userData.gender || ''
      });
      
      // Set initial profile image
      if (userData.profileImage) {
        setImagePreview(userData.profileImage);
      }
      
      // Load saved theme preference
      const savedTheme = localStorage.getItem('theme') || 'light';
      const savedFontSize = localStorage.getItem('fontSize') || 'medium';
      const savedNotifications = localStorage.getItem('notifications') !== 'false';
      
      setAppearanceSettings({
        theme: savedTheme,
        fontSize: savedFontSize,
        notifications: savedNotifications
      });
      
      // Apply theme on initial load
      applyTheme(savedTheme);
    }
  }, [userData]);

  // Apply theme to document
  const applyTheme = (theme) => {
    if (theme === 'dark') {
      document.body.classList.add('dark-mode');
      document.body.classList.remove('light-mode');
    } else {
      document.body.classList.add('light-mode');
      document.body.classList.remove('dark-mode');
    }
    localStorage.setItem('theme', theme);
  };

  // Apply font size
  const applyFontSize = (size) => {
    const sizes = {
      small: '14px',
      medium: '16px',
      large: '18px'
    };
    document.body.style.fontSize = sizes[size];
    localStorage.setItem('fontSize', size);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'phone') {
      // Allow only numbers and limit to 10 digits
      const numbersOnly = value.replace(/\D/g, '').slice(0, 10);
      setFormData({
        ...formData,
        [name]: numbersOnly
      });
      
      if (errors.phone) {
        setErrors({
          ...errors,
          phone: ''
        });
      }
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
      
      if (errors[name]) {
        setErrors({
          ...errors,
          [name]: ''
        });
      }
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData({
      ...passwordData,
      [name]: value
    });
    
    if (passwordErrors[name]) {
      setPasswordErrors({
        ...passwordErrors,
        [name]: ''
      });
    }
  };

  const handleAppearanceChange = (setting, value) => {
    const newSettings = {
      ...appearanceSettings,
      [setting]: value
    };
    setAppearanceSettings(newSettings);
    
    // Apply changes immediately
    if (setting === 'theme') {
      applyTheme(value);
    } else if (setting === 'fontSize') {
      applyFontSize(value);
    } else if (setting === 'notifications') {
      localStorage.setItem('notifications', value);
    }
  };

  const handleImageClick = () => {
    fileInputRef.current.click();
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.match('image.*')) {
        alert('Please select an image file');
        return;
      }
      
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB');
        return;
      }
      
      setProfileImage(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        
        // Update user data with new image (temporary)
        if (onUpdateProfile) {
          const updatedUser = {
            ...userData,
            profileImage: reader.result
          };
          onUpdateProfile(updatedUser);
        }
        
        setSuccessMessage('Profile picture updated!');
        setTimeout(() => setSuccessMessage(''), 3000);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateProfileForm = () => {
    const newErrors = {};
    
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    } else if (formData.firstName.length < 2) {
      newErrors.firstName = 'First name must be at least 2 characters';
    }
    
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    const phoneRegex = /^\d{10}$/;
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!phoneRegex.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid 10-digit phone number';
    }
    
    if (!formData.gender) {
      newErrors.gender = 'Please select gender';
    }
    
    return newErrors;
  };

  const validatePasswordForm = () => {
    const newErrors = {};
    
    if (!passwordData.currentPassword.trim()) {
      newErrors.currentPassword = 'Current password is required';
    }
    
    if (!passwordData.newPassword.trim()) {
      newErrors.newPassword = 'New password is required';
    } else if (passwordData.newPassword.length < 6) {
      newErrors.newPassword = 'Password must be at least 6 characters';
    }
    
    if (!passwordData.confirmPassword.trim()) {
      newErrors.confirmPassword = 'Please confirm your new password';
    } else if (passwordData.newPassword !== passwordData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    return newErrors;
  };

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    setErrors({});
    setSuccessMessage('');
    
    const validationErrors = validateProfileForm();
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    // Prepare updated user data
    const updatedUserData = {
      name: `${formData.firstName} ${formData.lastName}`,
      email: formData.email,
      phone: formData.phone,
      gender: formData.gender
    };
    
    // If profile image is selected, include it
    if (imagePreview && imagePreview.startsWith('data:image')) {
      updatedUserData.profileImage = imagePreview;
    }
    
    // Update parent component
    if (onUpdateProfile) {
      onUpdateProfile(updatedUserData);
    }
    
    // Show success message
    let message = 'Profile updated successfully!';
    if (profileImage) {
      message += ' Profile picture is saved for this session.';
    }
    setSuccessMessage(message);
    
    // Reset editing state
    setIsEditing(false);
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setProfileImage(null);
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    setPasswordErrors({});
    setPasswordSuccess('');
    
    const validationErrors = validatePasswordForm();
    
    if (Object.keys(validationErrors).length > 0) {
      setPasswordErrors(validationErrors);
      return;
    }
    
    // Simulate password change (In real app, you would make API call here)
    console.log('Password change request:', {
      currentPassword: passwordData.currentPassword,
      newPassword: passwordData.newPassword
    });
    
    // Show success message
    setPasswordSuccess('Password changed successfully!');
    
    // Reset form
    setPasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
    
    // Clear success message after 3 seconds
    setTimeout(() => setPasswordSuccess(''), 3000);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    const names = userData?.name ? userData.name.split(' ') : ['', ''];
    setFormData({
      firstName: names[0] || '',
      lastName: names[1] || '',
      email: userData?.email || '',
      phone: userData?.phone || '',
      gender: userData?.gender || ''
    });
    setErrors({});
    
    // Reset to original profile image
    if (userData?.profileImage) {
      setImagePreview(userData.profileImage);
    } else {
      setImagePreview(null);
    }
    setProfileImage(null);
  };

  // Get user's first initial for avatar
  const getUserInitial = () => {
    return userData?.name?.charAt(0) || 'U';
  };

  // Settings Tabs Component
  const SettingsTabs = () => (
    <div className="settings-tabs mb-4">
      <ul className="nav nav-tabs" style={{
        borderBottom: '2px solid #dee2e6',
        display: 'flex',
        gap: '10px'
      }}>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
            style={{
              padding: '10px 20px',
              border: 'none',
              backgroundColor: activeTab === 'profile' ? '#4a6fa5' : 'transparent',
              color: activeTab === 'profile' ? 'white' : '#666',
              borderRadius: '6px 6px 0 0',
              cursor: 'pointer',
              fontWeight: '500'
            }}
          >
            👤 Profile
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'security' ? 'active' : ''}`}
            onClick={() => setActiveTab('security')}
            style={{
              padding: '10px 20px',
              border: 'none',
              backgroundColor: activeTab === 'security' ? '#4a6fa5' : 'transparent',
              color: activeTab === 'security' ? 'white' : '#666',
              borderRadius: '6px 6px 0 0',
              cursor: 'pointer',
              fontWeight: '500'
            }}
          >
            🔐 Security
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'appearance' ? 'active' : ''}`}
            onClick={() => setActiveTab('appearance')}
            style={{
              padding: '10px 20px',
              border: 'none',
              backgroundColor: activeTab === 'appearance' ? '#4a6fa5' : 'transparent',
              color: activeTab === 'appearance' ? 'white' : '#666',
              borderRadius: '6px 6px 0 0',
              cursor: 'pointer',
              fontWeight: '500'
            }}
          >
            🎨 Appearance
          </button>
        </li>
      </ul>
    </div>
  );

  // Security Tab Content (Change Password)
  const SecurityTab = () => (
    <div className="card shadow-sm">
      <div className="card-body">
        <h3 className="card-title mb-4">🔐 Change Password</h3>
        <p className="text-muted mb-4">Update your password to keep your account secure</p>
        
        {passwordSuccess && (
          <div className="alert alert-success alert-dismissible fade show" role="alert">
            {passwordSuccess}
            <button type="button" className="btn-close" onClick={() => setPasswordSuccess('')}></button>
          </div>
        )}
        
        <form onSubmit={handlePasswordSubmit}>
          <div className="mb-3">
            <label className="form-label fw-bold">
              Current Password *
            </label>
            <input
              type="password"
              className={`form-control ${passwordErrors.currentPassword ? 'is-invalid' : ''}`}
              name="currentPassword"
              value={passwordData.currentPassword}
              onChange={handlePasswordChange}
              placeholder="Enter current password"
            />
            {passwordErrors.currentPassword && (
              <div className="invalid-feedback">
                {passwordErrors.currentPassword}
              </div>
            )}
          </div>
          
          <div className="mb-3">
            <label className="form-label fw-bold">
              New Password *
            </label>
            <input
              type="password"
              className={`form-control ${passwordErrors.newPassword ? 'is-invalid' : ''}`}
              name="newPassword"
              value={passwordData.newPassword}
              onChange={handlePasswordChange}
              placeholder="Enter new password (min. 6 characters)"
            />
            {passwordErrors.newPassword && (
              <div className="invalid-feedback">
                {passwordErrors.newPassword}
              </div>
            )}
            <div className="form-text">
              Must be at least 6 characters long
            </div>
          </div>
          
          <div className="mb-4">
            <label className="form-label fw-bold">
              Confirm New Password *
            </label>
            <input
              type="password"
              className={`form-control ${passwordErrors.confirmPassword ? 'is-invalid' : ''}`}
              name="confirmPassword"
              value={passwordData.confirmPassword}
              onChange={handlePasswordChange}
              placeholder="Confirm new password"
            />
            {passwordErrors.confirmPassword && (
              <div className="invalid-feedback">
                {passwordErrors.confirmPassword}
              </div>
            )}
          </div>
          
          <div className="d-flex gap-3">
            <button type="submit" className="btn btn-primary px-4">
              Update Password
            </button>
            <button 
              type="button" 
              onClick={() => {
                setPasswordData({
                  currentPassword: '',
                  newPassword: '',
                  confirmPassword: ''
                });
                setPasswordErrors({});
              }}
              className="btn btn-outline-secondary px-4"
            >
              Clear
            </button>
          </div>
        </form>
        
        <div className="alert alert-warning mt-4">
          <div className="d-flex">
            <div className="me-3">⚠️</div>
            <div>
              <h6 className="alert-heading">Security Tips</h6>
              <ul className="mb-0">
                <li>Use a strong, unique password</li>
                <li>Don't reuse passwords across different sites</li>
                <li>Consider using a password manager</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Appearance Tab Content
  const AppearanceTab = () => (
    <div className="card shadow-sm">
      <div className="card-body">
        <h3 className="card-title mb-4">🎨 Appearance Settings</h3>
        <p className="text-muted mb-4">Customize how the app looks and feels</p>
        
        {/* Theme Selection */}
        <div className="mb-4">
          <h5 className="mb-3">Theme</h5>
          <div className="row">
            <div className="col-md-6 mb-3">
              <div 
                className={`theme-option ${appearanceSettings.theme === 'light' ? 'selected' : ''}`}
                onClick={() => handleAppearanceChange('theme', 'light')}
                style={{
                  border: `2px solid ${appearanceSettings.theme === 'light' ? '#4a6fa5' : '#ddd'}`,
                  borderRadius: '8px',
                  padding: '20px',
                  cursor: 'pointer',
                  backgroundColor: '#f8f9fa',
                  transition: 'all 0.2s'
                }}
              >
                <div className="d-flex align-items-center gap-3">
                  <div style={{
                    width: '40px',
                    height: '40px',
                    backgroundColor: '#fff',
                    border: '2px solid #666',
                    borderRadius: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px'
                  }}>
                    ☀️
                  </div>
                  <div>
                    <h6 className="mb-1">Light Mode</h6>
                    <p className="text-muted mb-0 small">Bright and clean interface</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-6 mb-3">
              <div 
                className={`theme-option ${appearanceSettings.theme === 'dark' ? 'selected' : ''}`}
                onClick={() => handleAppearanceChange('theme', 'dark')}
                style={{
                  border: `2px solid ${appearanceSettings.theme === 'dark' ? '#4a6fa5' : '#444'}`,
                  borderRadius: '8px',
                  padding: '20px',
                  cursor: 'pointer',
                  backgroundColor: '#2c3e50',
                  color: 'white',
                  transition: 'all 0.2s'
                }}
              >
                <div className="d-flex align-items-center gap-3">
                  <div style={{
                    width: '40px',
                    height: '40px',
                    backgroundColor: '#34495e',
                    border: '2px solid #95a5a6',
                    borderRadius: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px'
                  }}>
                    🌙
                  </div>
                  <div>
                    <h6 className="mb-1">Dark Mode</h6>
                    <p className="mb-0 small" style={{ opacity: 0.8 }}>Easy on the eyes, saves battery</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Font Size */}
        <div className="mb-4">
          <h5 className="mb-3">Font Size</h5>
          <div className="d-flex gap-3">
            {['small', 'medium', 'large'].map(size => (
              <button
                key={size}
                className={`btn ${appearanceSettings.fontSize === size ? 'btn-primary' : 'btn-outline-primary'}`}
                onClick={() => handleAppearanceChange('fontSize', size)}
                style={{ textTransform: 'capitalize' }}
              >
                {size}
              </button>
            ))}
          </div>
          <div className="mt-2">
            <span style={{
              fontSize: appearanceSettings.fontSize === 'small' ? '14px' : 
                         appearanceSettings.fontSize === 'medium' ? '16px' : '18px'
            }}>
              This is how text will appear with {appearanceSettings.fontSize} font size.
            </span>
          </div>
        </div>
        
        {/* Notifications */}
        <div className="mb-4">
          <h5 className="mb-3">Notifications</h5>
          <div className="form-check form-switch">
            <input
              className="form-check-input"
              type="checkbox"
              role="switch"
              id="notificationsSwitch"
              checked={appearanceSettings.notifications}
              onChange={(e) => handleAppearanceChange('notifications', e.target.checked)}
              style={{ width: '3em', height: '1.5em' }}
            />
            <label className="form-check-label" htmlFor="notificationsSwitch">
              Enable notifications for updates and alerts
            </label>
          </div>
          <div className="form-text">
            You'll receive important updates about your account
          </div>
        </div>
        
        {/* Reset Button */}
        <div className="mt-4">
          <button
            className="btn btn-outline-secondary"
            onClick={() => {
              handleAppearanceChange('theme', 'light');
              handleAppearanceChange('fontSize', 'medium');
              handleAppearanceChange('notifications', true);
            }}
          >
            Reset to Defaults
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div className="bg-primary text-white p-4 rounded mb-4">
        <h2 className="mb-2">⚙️ Settings</h2>
        <p className="mb-0 opacity-75">Manage your profile, security, and appearance settings</p>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          {successMessage}
          <button type="button" className="btn-close" onClick={() => setSuccessMessage('')}></button>
        </div>
      )}

      {/* Settings Tabs */}
      <SettingsTabs />

      <div className="row">
        {/* Left Sidebar - Profile Card */}
        <div className="col-md-4 mb-4">
          <div className="card shadow-sm h-100">
            <div className="card-body text-center">
              {/* Profile Avatar with Camera */}
              <div className="position-relative d-inline-block mb-4">
                <div 
                  className="rounded-circle bg-primary d-flex align-items-center justify-content-center position-relative profile-avatar" 
                  style={{ 
                    width: '140px', 
                    height: '140px',
                    cursor: 'pointer',
                    overflow: 'hidden'
                  }}
                  onClick={handleImageClick}
                >
                  {imagePreview ? (
                    <img 
                      src={imagePreview} 
                      alt="Profile" 
                      className="w-100 h-100 object-fit-cover"
                    />
                  ) : (
                    <span className="text-white display-4 fw-bold">
                      {getUserInitial()}
                    </span>
                  )}
                  
                  {/* Camera Icon Overlay */}
                  <div className="position-absolute bottom-0 end-0 bg-primary rounded-circle p-2 border border-white shadow-sm">
                    <span className="text-white">📷</span>
                  </div>
                </div>
                
                {/* Hidden File Input */}
                <input
                  type="file"
                  ref={fileInputRef}
                  className="d-none"
                  accept="image/*"
                  onChange={handleImageChange}
                  capture="environment"
                />
              </div>
              
              {/* Image Upload Info */}
              <div className="alert alert-info mb-4">
                <small className="d-block">
                  <strong>Click the camera icon</strong> to update your profile picture
                </small>
              </div>
              
              {/* User Info */}
              <h3 className="card-title mb-3">
                {isEditing ? `${formData.firstName} ${formData.lastName}` : userData?.name || 'User Name'}
              </h3>
              <p className="text-muted mb-4">FLH User</p>
              
              {/* Quick Stats */}
              <div className="bg-light p-3 rounded mb-4">
                <h6 className="mb-3">Account Status</h6>
                <div className="d-flex justify-content-between mb-2">
                  <span>Member since:</span>
                  <span className="fw-bold">2024</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span>Last login:</span>
                  <span className="fw-bold">Today</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>Account type:</span>
                  <span className="badge bg-success">Verified</span>
                </div>
              </div>
              
              {/* Edit Profile Button (only show in profile tab) */}
              {activeTab === 'profile' && (
                <button 
                  onClick={() => setIsEditing(!isEditing)}
                  className={`btn w-100 mb-2 ${isEditing ? 'btn-secondary' : 'btn-primary'}`}
                >
                  {isEditing ? 'Cancel Edit' : 'Edit Profile'}
                </button>
              )}
              
              {/* Quick Navigation */}
              <div className="mt-4">
                <h6 className="mb-3">Quick Settings</h6>
                <div className="d-grid gap-2">
                  <button 
                    className={`btn ${activeTab === 'profile' ? 'btn-primary' : 'btn-outline-primary'}`}
                    onClick={() => setActiveTab('profile')}
                  >
                    👤 Profile
                  </button>
                  <button 
                    className={`btn ${activeTab === 'security' ? 'btn-primary' : 'btn-outline-primary'}`}
                    onClick={() => setActiveTab('security')}
                  >
                    🔐 Change Password
                  </button>
                  <button 
                    className={`btn ${activeTab === 'appearance' ? 'btn-primary' : 'btn-outline-primary'}`}
                    onClick={() => setActiveTab('appearance')}
                  >
                    🎨 Appearance
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Main Content Area */}
        <div className="col-md-8">
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            isEditing ? (
              <div className="card shadow-sm">
                <div className="card-body">
                  <h3 className="card-title mb-4">Edit Profile Information</h3>
                  
                  <form onSubmit={handleProfileSubmit}>
                    {/* First & Last Name */}
                    <div className="row mb-3">
                      <div className="col-md-6">
                        <label className="form-label fw-bold">
                          First Name *
                        </label>
                        <input
                          type="text"
                          className={`form-control ${errors.firstName ? 'is-invalid' : ''}`}
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleInputChange}
                          placeholder="Enter first name"
                        />
                        {errors.firstName && (
                          <div className="invalid-feedback">
                            {errors.firstName}
                          </div>
                        )}
                      </div>
                      
                      <div className="col-md-6">
                        <label className="form-label fw-bold">
                          Last Name *
                        </label>
                        <input
                          type="text"
                          className={`form-control ${errors.lastName ? 'is-invalid' : ''}`}
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleInputChange}
                          placeholder="Enter last name"
                        />
                        {errors.lastName && (
                          <div className="invalid-feedback">
                            {errors.lastName}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {/* Email */}
                    <div className="mb-3">
                      <label className="form-label fw-bold">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="Enter email address"
                      />
                      {errors.email && (
                        <div className="invalid-feedback">
                          {errors.email}
                        </div>
                      )}
                    </div>
                    
                    {/* Phone Number */}
                    <div className="mb-3">
                      <label className="form-label fw-bold">
                        Phone Number *
                      </label>
                      <div className="input-group">
                        <span className="input-group-text">+91</span>
                        <input
                          type="tel"
                          className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          placeholder="Enter 10-digit phone number"
                          maxLength="10"
                        />
                      </div>
                      {errors.phone && (
                        <div className="invalid-feedback d-block">
                          {errors.phone}
                        </div>
                      )}
                      <div className="form-text">
                        Must be exactly 10 digits
                      </div>
                    </div>
                    
                    {/* Gender */}
                    <div className="mb-4">
                      <label className="form-label fw-bold">
                        Gender *
                      </label>
                      <div className="d-flex gap-4">
                        {['male', 'female', 'other'].map((gender) => (
                          <div key={gender} className="form-check">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="gender"
                              id={`gender-${gender}`}
                              value={gender}
                              checked={formData.gender === gender}
                              onChange={handleInputChange}
                            />
                            <label className="form-check-label" htmlFor={`gender-${gender}`}>
                              {gender.charAt(0).toUpperCase() + gender.slice(1)}
                            </label>
                          </div>
                        ))}
                      </div>
                      {errors.gender && (
                        <div className="text-danger mt-2">
                          {errors.gender}
                        </div>
                      )}
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="d-flex gap-3">
                      <button 
                        type="submit" 
                        className="btn btn-primary px-4"
                      >
                        Save Changes
                      </button>
                      <button 
                        type="button" 
                        onClick={handleCancelEdit}
                        className="btn btn-outline-secondary px-4"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            ) : (
              /* View Mode - Profile Summary */
              <div className="card shadow-sm">
                <div className="card-body">
                  <h3 className="card-title mb-4">Profile Information</h3>
                  
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <div className="card bg-light">
                        <div className="card-body">
                          <h6 className="card-subtitle mb-2 text-muted">Full Name</h6>
                          <p className="card-text fs-5 fw-bold">
                            {userData?.name || 'Not provided'}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <div className="card bg-light">
                        <div className="card-body">
                          <h6 className="card-subtitle mb-2 text-muted">Email Address</h6>
                          <p className="card-text fs-5 fw-bold">
                            {userData?.email || 'Not provided'}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <div className="card bg-light">
                        <div className="card-body">
                          <h6 className="card-subtitle mb-2 text-muted">Phone Number</h6>
                          <p className="card-text fs-5 fw-bold">
                            {userData?.phone ? `+91 ${userData.phone}` : 'Not provided'}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <div className="card bg-light">
                        <div className="card-body">
                          <h6 className="card-subtitle mb-2 text-muted">Gender</h6>
                          <p className="card-text fs-5 fw-bold">
                            {userData?.gender ? 
                              userData.gender.charAt(0).toUpperCase() + userData.gender.slice(1) : 
                              'Not specified'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="alert alert-info mt-3">
                    <div className="d-flex">
                      <div className="me-3">ℹ️</div>
                      <div>
                        <h6 className="alert-heading">Profile Information</h6>
                        <p className="mb-0">
                          Your profile information is used for account verification and communication purposes.
                          Click the "Edit Profile" button to update your details.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          )}
          
          {/* Security Tab */}
          {activeTab === 'security' && <SecurityTab />}
          
          {/* Appearance Tab */}
          {activeTab === 'appearance' && <AppearanceTab />}
        </div>
      </div>
      
      {/* Add CSS for dark mode */}
      <style>
        {`
          .dark-mode {
            background-color: #1a1a1a;
            color: #ffffff;
          }
          
          .dark-mode .card {
            background-color: #2c3e50;
            color: #ffffff;
          }
          
          .dark-mode .bg-light {
            background-color: #34495e !important;
            color: #ffffff;
          }
          
          .dark-mode .text-muted {
            color: #bdc3c7 !important;
          }
          
          .dark-mode .alert-info {
            background-color: #0c5460;
            color: #d1ecf1;
          }
          
          .dark-mode .alert-warning {
            background-color: #856404;
            color: #fff3cd;
          }
          
          .dark-mode .btn-outline-primary {
            color: #3498db;
            border-color: #3498db;
          }
          
          .dark-mode .btn-outline-primary:hover {
            background-color: #3498db;
            color: white;
          }
        `}
      </style>
    </div>
  );
};

export default Profile;