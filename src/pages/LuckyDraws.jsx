import React, { useState, useEffect } from 'react';
import { FaTicketAlt, FaCalendar, FaTrophy, FaGift, FaRupeeSign, FaTimes, FaSearch } from 'react-icons/fa';
import { luckyDrawsData, staticLuckyDraws } from '../data/luckyDrawsData';
import { makePaymentFromWallet, userWallet } from '../data/walletData';
import { addNewEntry, getEntryReference } from '../utils/entryUtiles';

const LuckyDraws = () => {
  const [draws, setDraws] = useState([...luckyDrawsData, ...staticLuckyDraws]);
  const [selectedDraw, setSelectedDraw] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const [participationModal, setParticipationModal] = useState(false);
  const [wallet, setWallet] = useState(userWallet);
  const [activeCategory, setActiveCategory] = useState('all');
  const [participationData, setParticipationData] = useState({
    entries: 1,
    paymentMethod: 'upi'
  });
  const [userHistory, setUserHistory] = useState([]);
  const [sortBy, setSortBy] = useState('date');
  const [searchQuery, setSearchQuery] = useState('');

  // Only three categories: weekly, monthly, annual
  const categories = ['all', 'weekly', 'monthly', 'annual'];

  // Load user history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('luckyDrawHistory');
    if (savedHistory) {
      setUserHistory(JSON.parse(savedHistory));
    }
  }, []);

  // Save history to localStorage
  useEffect(() => {
    if (userHistory.length > 0) {
      localStorage.setItem('luckyDrawHistory', JSON.stringify(userHistory));
    }
  }, [userHistory]);

  // Sync wallet with centralized wallet
  useEffect(() => {
    setWallet({ ...userWallet });
  }, []);

  // Filter draws based on category
  const filteredDraws = activeCategory === 'all' 
    ? draws 
    : draws.filter(draw => draw.category.toLowerCase() === activeCategory);

  // Filter draws based on search query
  const searchedDraws = searchQuery.trim() === '' 
    ? filteredDraws 
    : filteredDraws.filter(draw => 
        draw.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        draw.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        draw.prize.toLowerCase().includes(searchQuery.toLowerCase()) ||
        draw.category.toLowerCase().includes(searchQuery.toLowerCase())
      );

  // Sort draws
  const sortedDraws = [...searchedDraws].sort((a, b) => {
    switch(sortBy) {
      case 'date':
        return new Date(a.drawDate) - new Date(b.drawDate);
      case 'prize':
        return parseFloat(b.prize.replace(/[^0-9]/g, '')) - parseFloat(a.prize.replace(/[^0-9]/g, ''));
      case 'entryFee':
        return parseFloat(a.entryFee.replace(/[^0-9]/g, '')) - parseFloat(b.entryFee.replace(/[^0-9]/g, ''));
      default:
        return 0;
    }
  });

  // Handle search
  const handleSearch = (e) => {
    e.preventDefault();
  };

  // Clear search
  const handleClearSearch = () => {
    setSearchQuery('');
  };

  const handleViewDetails = (draw) => {
    setSelectedDraw(draw);
    setViewMode('detail');
  };

  const handleParticipateClick = (draw) => {
    setSelectedDraw(draw);
    setParticipationModal(true);
  };

  const handleParticipationSubmit = (e) => {
    e.preventDefault();
    
    const totalCost = calculateTotalCost();
    
    try {
      // Make payment from centralized wallet
      makePaymentFromWallet(
        totalCost,
        `Lucky Draw: ${selectedDraw.name} - ${participationData.entries} entries`,
        'lucky_draw'
      );

      // ADD ENTRY TO MYENTRIES
      addNewEntry({
        title: selectedDraw.name,
        description: `Lucky Draw Participation - Prize: ${selectedDraw.prize}`,
        category: 'lucky-draw',
        type: 'Lucky Draw Participation',
        amount: totalCost,
        status: 'Participated',
        quantity: participationData.entries,
        drawDate: selectedDraw.drawDate,
        prize: selectedDraw.prize,
        entryFee: selectedDraw.entryFee,
        reference: getEntryReference('lucky-draw')
      });

      const participation = {
        id: `LD${Date.now()}`,
        drawId: selectedDraw.id,
        drawName: selectedDraw.name,
        entries: participationData.entries,
        totalCost: totalCost,
        date: new Date().toISOString(),
        drawDate: selectedDraw.drawDate,
        status: 'Confirmed'
      };

      // Add to user history
      const newHistory = [participation, ...userHistory];
      setUserHistory(newHistory);

      // Update draws participants
      setDraws(prevDraws => 
        prevDraws.map(draw => 
          draw.id === selectedDraw.id 
            ? { ...draw, participants: (draw.participants || 0) + participationData.entries }
            : draw
        )
      );

      // Update local wallet state
      setWallet({ ...userWallet });

      // Reset form
      setParticipationModal(false);
      setParticipationData({
        entries: 1,
        paymentMethod: 'upi'
      });

      // Show success message
      alert(`✅ Participation successful!\n\n• Draw: ${selectedDraw.name}\n• Entries: ${participationData.entries}\n• Total Cost: ₹${totalCost}\n• Entry has been added to My Entries`);

    } catch (error) {
      alert('❌ Payment failed: ' + error.message);
    }
  };

  const calculateTotalCost = () => {
    if (!selectedDraw || !selectedDraw.entryFee) return 0;
    const entryFee = parseFloat(selectedDraw.entryFee.replace(/[^0-9]/g, '') || 0);
    return entryFee * participationData.entries;
  };

  const formatDrawDate = (date) => {
    const drawDate = new Date(date);
    const today = new Date();
    const diffTime = drawDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays < 0) return 'Completed';
    return `in ${diffDays} days`;
  };

  const getBadgeColor = (category) => {
    const colors = {
      weekly: '#3498db',
      monthly: '#e74c3c',
      annual: '#9b59b6'
    };
    return colors[category.toLowerCase()] || '#95a5a6';
  };

  const getStatusColor = (status) => {
    const colors = {
      active: '#27ae60',
      upcoming: '#3498db',
      completed: '#95a5a6'
    };
    return colors[status.toLowerCase()] || '#95a5a6';
  };

  const shareDraw = (draw) => {
    const shareText = `Join ${draw.name} - Win ${draw.prize}! Entry Fee: ${draw.entryFee}. Draw Date: ${draw.drawDate}`;
    if (navigator.share) {
      navigator.share({
        title: draw.name,
        text: shareText,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(shareText);
      alert('Draw details copied to clipboard! Share with your friends.');
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      {/* Header */}
      <div style={{ 
        backgroundColor: '#e74c3c', 
        color: 'white', 
        padding: '30px', 
        borderRadius: '12px',
        marginBottom: '30px',
        backgroundImage: 'linear-gradient(135deg, #e74c3c 0%, #c0392b 100%)'
      }}>
        <h1 style={{ margin: 0, fontSize: '36px', display: 'flex', alignItems: 'center', gap: '15px' }}>
          <FaTicketAlt /> Lucky Draws
        </h1>
        <p style={{ textAlign: 'left', margin: '10px 0 0 0', fontSize: '18px', opacity: 0.9 }}>
          Try your luck and win amazing prizes! 
        </p>
      </div>

      {/* Controls Container - Now includes Search Bar on right side */}
      <div style={{
        backgroundColor: 'white',
        padding: '20px',
        borderRadius: '12px',
        marginBottom: '30px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h4 style={{ margin: 0, color: '#2c3e50' }}>
              Available Lucky Draws ({searchedDraws.length})
            </h4>
            {searchQuery && (
              <p style={{ margin: '5px 0 0 0', fontSize: '14px', color: '#666' }}>
                Search results for: "{searchQuery}"
              </p>
            )}
          </div>
          
          {/* SEARCH BAR - Moved to right side */}
          <div style={{ width: '350px' }}>
            <form onSubmit={handleSearch}>
              <div style={{ 
                position: 'relative',
                display: 'flex',
                alignItems: 'center'
              }}>
                <FaSearch style={{
                  position: 'absolute',
                  left: '15px',
                  color: '#95a5a6',
                  fontSize: '18px',
                  zIndex: 1
                }} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search draws..."
                  style={{
                    width: '100%',
                    padding: '12px 20px 12px 45px',
                    border: '1px solid #ddd',
                    borderRadius: '8px',
                    fontSize: '16px',
                    backgroundColor: '#f8f9fa',
                    color: '#333',
                    transition: 'all 0.3s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#e74c3c'}
                  onBlur={(e) => e.target.style.borderColor = '#ddd'}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      background: 'none',
                      border: 'none',
                      color: '#95a5a6',
                      cursor: 'pointer',
                      fontSize: '16px',
                      padding: '5px'
                    }}
                  >
                    <FaTimes />
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Category Filter */}
        <div>
          <h6 style={{ textAlign: 'left', marginBottom: '10px', color: '#0f0f0f' }}>Filter by Category</h6>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                style={{
                  padding: '8px 20px',
                  backgroundColor: activeCategory === category ? getBadgeColor(category) : '#f8f9fa',
                  color: activeCategory === category ? 'white' : '#333',
                  border: `1px solid ${activeCategory === category ? getBadgeColor(category) : '#ddd'}`,
                  borderRadius: '20px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  textTransform: 'capitalize',
                  transition: 'all 0.2s'
                }}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Search Results Info - Below category filters */}
        {searchQuery && (
          <div style={{
            marginTop: '15px',
            padding: '10px 15px',
            borderRadius: '6px',
            fontSize: '14px',
            color: '#666',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
        </div>
        )}
      </div>

      {/* No Results Message */}
      {sortedDraws.length === 0 && (
        <div style={{
          backgroundColor: 'white',
          padding: '40px',
          borderRadius: '12px',
          textAlign: 'center',
          marginBottom: '30px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '48px', color: '#ddd', marginBottom: '20px' }}>
            🎯
          </div>
          <h4 style={{ color: '#666', marginBottom: '10px' }}>
            No lucky draws found
          </h4>
          <p style={{ color: '#999', marginBottom: '20px' }}>
            {searchQuery 
              ? `No results found for "${searchQuery}". Try a different search term.`
              : 'No lucky draws available in this category.'}
          </p>
          {searchQuery && (
            <button
              onClick={handleClearSearch}
              style={{
                padding: '10px 25px',
                backgroundColor: '#e74c3c',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '15px',
                fontWeight: '600'
              }}
            >
              View All Draws
            </button>
          )}
        </div>
      )}

      {/* Lucky Draws Grid */}
      {viewMode === 'grid' && sortedDraws.length > 0 && (
        <div className="row">
          {sortedDraws.map(draw => (
            <div key={draw.id} className="col-md-6 mb-4">
              <div style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                overflow: 'hidden',
                boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
                transition: 'transform 0.3s',
                height: '100%',
                border: `1px solid ${getBadgeColor(draw.category)}20`
              }}>
                {/* Draw Header */}
                <div style={{
                  padding: '25px',
                  borderBottom: '1px solid #eee'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ 
                        marginBottom: '10px',
                        fontSize: '20px',
                        fontWeight: 'bold',
                        color: '#2c3e50'
                      }}>
                        {draw.name}
                      </div>
                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <span style={{
                          display: 'inline-block',
                          backgroundColor: getBadgeColor(draw.category) + '20',
                          color: getBadgeColor(draw.category),
                          padding: '4px 12px',
                          borderRadius: '20px',
                          fontSize: '12px',
                          fontWeight: '500'
                        }}>
                          {draw.category}
                        </span>
                        <span style={{
                          display: 'inline-block',
                          backgroundColor: getStatusColor(draw.status) + '20',
                          color: getStatusColor(draw.status),
                          padding: '4px 12px',
                          borderRadius: '20px',
                          fontSize: '12px',
                          fontWeight: '500'
                        }}>
                          {draw.status}
                        </span>
                        {draw.isStatic && (
                          <span style={{
                            display: 'inline-block',
                            backgroundColor: '#9b59b620',
                            color: '#9b59b6',
                            padding: '4px 12px',
                            borderRadius: '20px',
                            fontSize: '12px',
                            fontWeight: '500'
                          }}>
                            Static
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <p style={{ 
                    color: '#666', 
                    margin: '15px 0',
                    fontSize: '14px'
                  }}>
                    {draw.description}
                  </p>
                </div>

                {/* Draw Details */}
                <div style={{ padding: '25px' }}>
                  {/* Prize Display */}
                  <div style={{
                    backgroundColor: '#fff8e1',
                    padding: '15px',
                    borderRadius: '8px',
                    marginBottom: '20px',
                    textAlign: 'center'
                  }}>
                    <div style={{ fontSize: '13px', color: '#e67e22', marginBottom: '5px' }}>
                      Grand Prize
                    </div>
                    <div style={{ fontSize: '22px', color: '#e74c3c', fontWeight: 'bold' }}>
                      {draw.prize}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '30px', marginBottom: '20px' }}>
                    <div>
                      <div style={{ fontSize: '13px', color: '#999', marginBottom: '5px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <FaCalendar /> Draw End Date
                      </div>
                      <div style={{ fontSize: '16px', color: '#3498db', fontWeight: 'bold' }}>
                        {draw.drawDate}
                      </div>
                      <div style={{ fontSize: '12px', color: '#95a5a6' }}>
                        {formatDrawDate(draw.drawDate)}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '13px', color: '#999', marginBottom: '5px' }}>
                        Entry Fee
                      </div>
                      <div style={{ fontSize: '20px', color: '#9b59b6', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <FaRupeeSign /> {draw.entryFee}
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: 'flex', gap: '15px' }}>
                    <button
                      onClick={() => handleViewDetails(draw)}
                      style={{
                        flex: 1,
                        padding: '12px',
                        backgroundColor: 'transparent',
                        color: '#e74c3c',
                        border: '2px solid #e74c3c',
                        borderRadius: '6px',
                        fontSize: '15px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px'
                      }}
                    >
                      <FaGift /> View Details
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detailed View */}
      {viewMode === 'detail' && selectedDraw && (
        <div style={{
          backgroundColor: 'white',
          padding: '30px',
          borderRadius: '12px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          marginBottom: '30px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '25px' }}>
            <div>
              <h2 style={{ color: '#2c3e50', margin: 0 }}>
                {selectedDraw.name}
              </h2>
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <span style={{
                  display: 'inline-block',
                  backgroundColor: getBadgeColor(selectedDraw.category) + '20',
                  color: getBadgeColor(selectedDraw.category),
                  padding: '4px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: '500'
                }}>
                  {selectedDraw.category}
                </span>
                <span style={{
                  display: 'inline-block',
                  backgroundColor: getStatusColor(selectedDraw.status) + '20',
                  color: getStatusColor(selectedDraw.status),
                  padding: '4px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: '500'
                }}>
                  {selectedDraw.status}
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setViewMode('grid')}
                style={{
                  padding: '8px 20px',
                  backgroundColor: '#95a5a6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Back to List
              </button>
              <button
                onClick={() => handleParticipateClick(selectedDraw)}
                style={{
                  padding: '8px 20px',
                  backgroundColor: '#e74c3c',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <FaTicketAlt /> Buy Tickets
              </button>
            </div>
          </div>

          {/* Main Info */}
          <div className="row" style={{ marginBottom: '30px' }}>
            <div className="col-md-8">
              <div style={{ marginBottom: '20px' }}>
                <h5 style={{ color: '#34495e', marginBottom: '10px' }}>Description</h5>
                <p style={{ color: '#666', lineHeight: '1.6' }}>
                  {selectedDraw.detailedDescription || selectedDraw.description}
                </p>
              </div>

              {/* Prizes */}
              <div style={{ marginBottom: '30px' }}>
                <h5 style={{ color: '#34495e', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <FaTrophy /> Prize Distribution
                </h5>
                <div style={{
                  backgroundColor: '#f8f9fa',
                  padding: '20px',
                  borderRadius: '8px'
                }}>
                  <ul style={{ listStyle: 'none', padding: 0 }}>
                    {selectedDraw.prizes?.map((prize, index) => (
                      <li key={index} style={{ 
                        padding: '10px 0', 
                        borderBottom: '1px solid #eee',
                        color: '#333',
                        fontSize: '15px'
                      }}>
                        <span style={{ 
                          display: 'inline-block',
                          width: '24px',
                          height: '24px',
                          backgroundColor: index === 0 ? '#e74c3c' : 
                                        index === 1 ? '#95a5a6' : 
                                        index === 2 ? '#f39c12' : '#3498db',
                          color: 'white',
                          borderRadius: '50%',
                          textAlign: 'center',
                          lineHeight: '24px',
                          marginRight: '10px',
                          fontSize: '12px'
                        }}>
                          {index + 1}
                        </span>
                        {prize}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
            
            <div className="col-md-4">
              {/* Stats Card */}
              <div style={{
                backgroundColor: '#f8f9fa',
                padding: '25px',
                borderRadius: '10px',
                borderLeft: '4px solid #e74c3c'
              }}>
                <h5 style={{ marginBottom: '20px', color: '#2c3e50' }}>Draw Details</h5>
                
                <div style={{ marginBottom: '20px' }}>
                  <div style={{ fontSize: '13px', color: '#999', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <FaCalendar /> Draw End Date
                  </div>
                  <div style={{ fontSize: '18px', color: '#3498db', fontWeight: 'bold', marginTop: '5px' }}>
                    {selectedDraw.drawDate}
                  </div>
                  <div style={{ fontSize: '12px', color: '#95a5a6', marginTop: '5px' }}>
                    {formatDrawDate(selectedDraw.drawDate)}
                  </div>
                </div>
                
                <div style={{ marginBottom: '20px' }}>
                  <div style={{ fontSize: '13px', color: '#999' }}>Entry Fee</div>
                  <div style={{ fontSize: '24px', color: '#9b59b6', fontWeight: 'bold' }}>
                    {selectedDraw.entryFee}
                  </div>
                  <div style={{ fontSize: '12px', color: '#95a5a6' }}>
                    per entry
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Features */}

          {/* Terms and Conditions */}
          {selectedDraw.terms && selectedDraw.terms.length > 0 && (
            <div>
              <h5 style={{ color: '#34495e', marginBottom: '15px' }}>Terms and Conditions</h5>
              <div style={{
                backgroundColor: '#f8f9fa',
                padding: '20px',
                borderRadius: '8px'
              }}>
                <ul style={{ margin: 0, paddingLeft: '20px' }}>
                  {selectedDraw.terms.map((term, index) => (
                    <li key={index} style={{ marginBottom: '10px', color: '#666', fontSize: '14px' }}>
                      {term}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Participation Modal */}
      {participationModal && selectedDraw && (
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
              <h3 style={{ margin: 0, color: '#2c3e50' }}>
                Participate in {selectedDraw.name}
              </h3>
              <button
                onClick={() => {
                  setParticipationModal(false);
                  setParticipationData({
                    entries: 1,
                    paymentMethod: 'upi'
                  });
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  color: '#95a5a5',
                  cursor: 'pointer'
                }}
              >
                <FaTimes />
              </button>
            </div>

            <div style={{
              backgroundColor: '#f8f9fa',
              padding: '20px',
              borderRadius: '8px',
              marginBottom: '25px'
            }}>
              <div style={{ textAlign: 'center', marginBottom: '15px' }}>
                <div style={{ fontSize: '14px', color: '#999' }}>Grand Prize</div>
                <div style={{ fontSize: '28px', color: '#e74c3c', fontWeight: 'bold' }}>
                  {selectedDraw.prize}
                </div>
              </div>
              
              <div className="row">
                <div className="col-md-6">
                  <p style={{ margin: 0, fontSize: '14px' }}><strong>Entry Fee:</strong> {selectedDraw.entryFee}</p>
                </div>
                <div className="col-md-6">
                  <p style={{ margin: 0, fontSize: '14px' }}><strong>Draw End Date:</strong> {selectedDraw.drawDate}</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleParticipationSubmit}>
              <div className="mb-3">
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#333' }}>
                  Number of Entries *
                </label>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => setParticipationData(prev => ({ 
                      ...prev, 
                      entries: Math.max(1, prev.entries - 1) 
                    }))}
                    style={{
                      padding: '10px 15px',
                      backgroundColor: '#ecf0f1',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '18px',
                      color: '#333'
                    }}
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={participationData.entries}
                    onChange={(e) => setParticipationData({...participationData, entries: parseInt(e.target.value) || 1})}
                    min="1"
                    max="100"
                    style={{
                      flex: 1,
                      padding: '12px',
                      border: '1px solid #ddd',
                      borderRadius: '6px',
                      fontSize: '16px',
                      textAlign: 'center',
                      color: '#333',
                      backgroundColor: '#f8f9fa'
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setParticipationData(prev => ({ 
                      ...prev, 
                      entries: Math.min(100, prev.entries + 1) 
                    }))}
                    style={{
                      padding: '10px 15px',
                      backgroundColor: '#ecf0f1',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '18px',
                      color: '#333'
                    }}
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Cost Calculation */}
              <div style={{
                backgroundColor: '#e8f4f8',
                padding: '15px',
                borderRadius: '8px',
                marginBottom: '25px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <span style={{ color: '#4a6fa5' }}>Entry Fee</span>
                  <span style={{ fontWeight: 'bold' }}>{selectedDraw.entryFee} × {participationData.entries}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <span style={{ color: '#4a6fa5' }}>Service Charge</span>
                  <span style={{ fontWeight: 'bold' }}>₹0</span>
                </div>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between',
                  paddingTop: '10px',
                  borderTop: '1px solid #4a6fa550',
                  fontSize: '18px',
                  fontWeight: 'bold',
                  color: '#2c3e50'
                }}>
                  <span>Total Amount</span>
                  <span>₹{calculateTotalCost()}</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '15px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setParticipationModal(false);
                    setParticipationData({
                      entries: 1,
                      paymentMethod: 'upi'
                    });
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
                  type="submit"
                  disabled={calculateTotalCost() > wallet.balance}
                  style={{
                    flex: 1,
                    padding: '12px',
                    backgroundColor: calculateTotalCost() > wallet.balance ? '#95a5a6' : '#e74c3c',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: calculateTotalCost() > wallet.balance ? 'not-allowed' : 'pointer',
                    fontWeight: '600',
                    opacity: calculateTotalCost() > wallet.balance ? 0.6 : 1
                  }}
                >
                  {calculateTotalCost() > wallet.balance ? 'Insufficient Balance' : 'Pay from Wallet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* How it Works Section */}
      <div style={{
        backgroundColor: 'white',
        padding: '30px',
        borderRadius: '12px',
        marginTop: '40px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ marginBottom: '25px', color: '#2c3e50' }}>How Lucky Draws Work</h3>
        <div className="row">
          <div className="col-md-3 mb-3">
            <div style={{
              textAlign: 'center',
              padding: '20px'
            }}>
              <div style={{ 
                fontSize: '32px', 
                marginBottom: '15px',
                color: '#3498db'
              }}>1</div>
              <h5 style={{ marginBottom: '10px' }}>Choose Draw</h5>
              <p style={{ color: '#666', fontSize: '14px' }}>
                Select from various lucky draws
              </p>
            </div>
          </div>
          <div className="col-md-3 mb-3">
            <div style={{
              textAlign: 'center',
              padding: '20px'
            }}>
              <div style={{ 
                fontSize: '32px', 
                marginBottom: '15px',
                color: '#e74c3c'
              }}>2</div>
              <h5 style={{ marginBottom: '10px' }}>Buy Entries</h5>
              <p style={{ color: '#666', fontSize: '14px' }}>
                Purchase entries to participate
              </p>
            </div>
          </div>
          <div className="col-md-3 mb-3">
            <div style={{
              textAlign: 'center',
              padding: '20px'
            }}>
              <div style={{ 
                fontSize: '32px', 
                marginBottom: '15px',
                color: '#f39c12'
              }}>3</div>
              <h5 style={{ marginBottom: '10px' }}>Wait for Draw</h5>
              <p style={{ color: '#666', fontSize: '14px' }}>
                Draw happens on scheduled date
              </p>
            </div>
          </div>
          <div className="col-md-3 mb-3">
            <div style={{
              textAlign: 'center',
              padding: '20px'
            }}>
              <div style={{ 
                fontSize: '32px', 
                marginBottom: '15px',
                color: '#27ae60'
              }}>4</div>
              <h5 style={{ marginBottom: '10px' }}>Claim Prize</h5>
              <p style={{ color: '#666', fontSize: '14px' }}>
                If you win, claim your prize
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LuckyDraws;