import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const SearchResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  // Memoize sidebar sections to prevent unnecessary re-renders
  const sidebarSections = useMemo(() => ({
    'products': {
      name: 'Products',
      route: '/products',
      icon: '🛍️',
      keywords: ['products', 'shop', 'buy', 'electronics', 'items', 'goods', 'purchase']
    },
    'lucky-draws': {
      name: 'Lucky Draws',
      route: '/lucky-draws',
      icon: '🎰',
      keywords: ['lucky', 'draw', 'lottery', 'win', 'prize', 'gamble', 'chance', 'luckydraw']
    },
    'schemes': {
      name: 'Schemes',
      route: '/schemes',
      icon: '📋',
      keywords: ['scheme', 'plan', 'offer', 'program', 'benefit', 'subsidy', 'discount', 'offer']
    },
    'ecb': {
      name: 'ECB',
      route: '/ecb',
      icon: '🏦',
      keywords: ['ecb', 'loan', 'credit', 'bank', 'finance', 'money', 'borrow', 'lending']
    }
  }), []);

  // Memoize mock data
  const mockData = useMemo(() => ({
    products: [
      { id: 'p1', name: 'Smartphone', price: 29999, description: 'Latest smartphone' },
      { id: 'p2', name: 'Laptop', price: 59999, description: 'Gaming laptop' },
      { id: 'p3', name: 'Headphones', price: 2999, description: 'Wireless headphones' },
    ],
    'lucky-draws': [
      { id: 'ld1', name: 'Daily Lucky Draw', prize: 'iPhone 15', entries: 1500 },
      { id: 'ld2', name: 'Weekly Mega Draw', prize: '₹1,00,000', entries: 5000 },
      { id: 'ld3', name: 'Festival Special', prize: 'Car', entries: 10000 },
    ],
    schemes: [
      { id: 's1', name: 'ECB Loan Scheme', benefit: 'Low interest loans' },
      { id: 's2', name: 'Education Scheme', benefit: 'Scholarship program' },
      { id: 's3', name: 'Business Grant', benefit: 'Startup funding' },
    ],
    ecb: [
      { id: 'e1', name: 'Balance Check', feature: 'View wallet balance' },
      { id: 'e2', name: 'Transfer Money', feature: 'Send money to others' },
      { id: 'e3', name: 'Transaction History', feature: 'View all transactions' },
    ]
  }), []);

  // Create a search function with useCallback to prevent unnecessary re-creations
  const performSearch = useCallback((query, sections, data) => {
    if (!query.trim()) return [];

    const searchResults = [];
    const queryLower = query.toLowerCase().trim();
    
    // 1. First, check if query matches any section directly
    Object.entries(sections).forEach(([sectionId, section]) => {
      // Check section name
      if (section.name.toLowerCase().includes(queryLower)) {
        searchResults.push({
          id: sectionId,
          name: section.name,
          type: 'section',
          category: 'Main Section',
          icon: section.icon,
          route: section.route,
          priority: 1 // High priority for direct matches
        });
      }
      
      // Check section keywords
      if (section.keywords.some(keyword => 
        keyword.toLowerCase().includes(queryLower) || 
        queryLower.includes(keyword.toLowerCase())
      )) {
        const exists = searchResults.some(r => r.id === sectionId);
        if (!exists) {
          searchResults.push({
            id: sectionId,
            name: section.name,
            type: 'section',
            category: 'Main Section',
            icon: section.icon,
            route: section.route,
            priority: 2 // Medium priority for keyword matches
          });
        }
      }
    });

    // 2. Search within each section's data
    Object.entries(data).forEach(([sectionId, items]) => {
      const sectionItems = items.filter(item => 
        item.name.toLowerCase().includes(queryLower) ||
        (item.description && item.description.toLowerCase().includes(queryLower)) ||
        (item.prize && item.prize.toLowerCase().includes(queryLower)) ||
        (item.benefit && item.benefit.toLowerCase().includes(queryLower)) ||
        (item.feature && item.feature.toLowerCase().includes(queryLower))
      );
      
      sectionItems.forEach(item => {
        searchResults.push({
          id: item.id,
          name: item.name,
          type: sectionId === 'products' ? 'product' : 'item',
          category: sections[sectionId]?.name || sectionId,
          icon: sections[sectionId]?.icon || '📄',
          section: sectionId,
          data: item,
          priority: 3 // Lower priority for content matches
        });
      });
    });

    // Sort by priority (direct matches first)
    return searchResults.sort((a, b) => a.priority - b.priority);
  }, []);

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const query = queryParams.get('q') || '';
    setSearchQuery(query);

    if (query.trim()) {
      setLoading(true);
      setTimeout(() => {
        const searchResults = performSearch(query, sidebarSections, mockData);
        setResults(searchResults);
        setLoading(false);
      }, 500);
    } else {
      setResults([]);
      setLoading(false);
    }
  }, [location.search, performSearch, sidebarSections, mockData]);

  const handleNavigate = (item) => {
    if (item.type === 'section') {
      // Navigate to the section route
      navigate(item.route);
      
      // Dispatch event to activate sidebar section
      const event = new CustomEvent('activate-sidebar-section', {
        detail: {
          section: item.id,
          name: item.name,
          from: 'search'
        }
      });
      window.dispatchEvent(event);
      
      // Store in session storage for sidebar to read
      sessionStorage.setItem('activeSidebarSection', item.id);
    } else {
      // Navigate to the item within section
      navigate(item.route || `/${item.section}`);
      
      // Dispatch event with item details
      const event = new CustomEvent('navigate-to-item', {
        detail: {
          section: item.section,
          itemId: item.id,
          itemName: item.name,
          from: 'search'
        }
      });
      window.dispatchEvent(event);
      
      // Store in session storage
      sessionStorage.setItem('activeSidebarSection', item.section);
      sessionStorage.setItem('activeItem', JSON.stringify({
        id: item.id,
        name: item.name
      }));
    }
  };

  const highlightText = (text, query) => {
    if (!query.trim()) return text;
    
    const regex = new RegExp(`(${query})`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, index) => 
      part.toLowerCase() === query.toLowerCase() ? 
        <span key={index} style={{ backgroundColor: '#fff3cd', fontWeight: 'bold' }}>{part}</span> : 
        part
    );
  };

  return (
    <div style={{ 
      maxWidth: '1200px', 
      margin: '0 auto',
      padding: '20px',
      minHeight: '80vh'
    }}>
      {/* Search Header */}
      <div style={{
        backgroundColor: '#f8f9fa',
        padding: '30px',
        borderRadius: '12px',
        marginBottom: '30px',
        borderLeft: '5px solid #4a6fa5'
      }}>
        <h1 style={{ marginBottom: '15px', color: '#2c3e50' }}>
          🔍 Search Results
        </h1>
        
        <div style={{
          backgroundColor: 'white',
          padding: '15px',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ fontSize: '24px', color: '#4a6fa5' }}>📋</div>
            <div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#2c3e50' }}>
                {searchQuery ? `Searching for: "${searchQuery}"` : 'Enter a search term'}
              </div>
              {searchQuery && (
                <div style={{ fontSize: '14px', color: '#666', marginTop: '5px' }}>
                  Found {results.length} result{results.length !== 1 ? 's' : ''}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '60px 20px',
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}>
          <div style={{
            width: '50px',
            height: '50px',
            border: '5px solid #f3f3f3',
            borderTop: '5px solid #4a6fa5',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 20px'
          }}></div>
          <p style={{ 
            color: '#666', 
            fontSize: '18px',
            fontWeight: '500'
          }}>
            Searching in all sections...
          </p>
        </div>
      ) : results.length > 0 ? (
        <>
          {/* Quick Navigation to Sections */}
          {results.some(r => r.type === 'section') && (
            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ 
                color: '#2c3e50', 
                marginBottom: '15px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                📍 Main Sections
              </h3>
              <div className="row">
                {results
                  .filter(item => item.type === 'section')
                  .map(section => (
                    <div key={section.id} className="col-md-3 mb-3">
                      <div 
                        style={{
                          backgroundColor: 'white',
                          padding: '25px',
                          borderRadius: '12px',
                          boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease',
                          border: '2px solid #e8eef5',
                          height: '100%',
                          textAlign: 'center'
                        }}
                        onClick={() => handleNavigate(section)}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateY(-5px)';
                          e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.15)';
                          e.currentTarget.style.borderColor = '#4a6fa5';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.08)';
                          e.currentTarget.style.borderColor = '#e8eef5';
                        }}
                      >
                        <div style={{ 
                          fontSize: '40px',
                          marginBottom: '15px'
                        }}>
                          {section.icon}
                        </div>
                        <h5 style={{ 
                          marginBottom: '10px',
                          color: '#2c3e50'
                        }}>
                          {highlightText(section.name, searchQuery)}
                        </h5>
                        <div style={{ 
                          fontSize: '12px',
                          color: '#4a6fa5',
                          backgroundColor: '#e8eef5',
                          padding: '4px 10px',
                          borderRadius: '20px',
                          display: 'inline-block'
                        }}>
                          Main Section
                        </div>
                        <div style={{
                          marginTop: '15px',
                          fontSize: '12px',
                          color: '#666'
                        }}>
                          Click to navigate
                        </div>
                      </div>
                    </div>
                  ))
                }
              </div>
            </div>
          )}

          {/* Items within Sections */}
          {results.some(r => r.type !== 'section') && (
            <div>
              <h3 style={{ 
                color: '#2c3e50', 
                marginBottom: '15px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                📄 Related Items
              </h3>
              <div className="row">
                {results
                  .filter(item => item.type !== 'section')
                  .map(item => (
                    <div key={item.id} className="col-md-4 mb-4">
                      <div 
                        style={{
                          backgroundColor: 'white',
                          padding: '20px',
                          borderRadius: '12px',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease',
                          border: '1px solid #e8eef5',
                          height: '100%'
                        }}
                        onClick={() => handleNavigate(item)}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateY(-3px)';
                          e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.12)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '15px' }}>
                          <div style={{ 
                            fontSize: '24px',
                            color: '#4a6fa5'
                          }}>
                            {item.icon}
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                              <h5 style={{ 
                                margin: '0 0 8px 0',
                                fontSize: '16px',
                                color: '#2c3e50'
                              }}>
                                {highlightText(item.name, searchQuery)}
                              </h5>
                              <span style={{
                                fontSize: '12px',
                                color: '#fff',
                                backgroundColor: '#4a6fa5',
                                padding: '2px 8px',
                                borderRadius: '12px'
                              }}>
                                {item.type === 'product' ? 'Product' : 'Item'}
                              </span>
                            </div>
                            
                            <div style={{ 
                              fontSize: '13px',
                              color: '#666',
                              marginBottom: '10px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '5px'
                            }}>
                              <span style={{
                                fontSize: '12px',
                                color: '#4a6fa5',
                                backgroundColor: '#e8eef5',
                                padding: '2px 8px',
                                borderRadius: '12px'
                              }}>
                                {item.category}
                              </span>
                            </div>
                            
                            {item.data?.price && (
                              <div style={{
                                fontSize: '18px',
                                fontWeight: 'bold',
                                color: '#e74c3c',
                                marginBottom: '10px'
                              }}>
                                ₹{item.data.price.toLocaleString()}
                              </div>
                            )}
                            
                            {item.data?.description && (
                              <p style={{
                                fontSize: '13px',
                                color: '#666',
                                marginBottom: '15px',
                                lineHeight: '1.4'
                              }}>
                                {highlightText(item.data.description.substring(0, 80) + '...', searchQuery)}
                              </p>
                            )}
                            
                            {item.data?.prize && (
                              <div style={{
                                fontSize: '14px',
                                color: '#27ae60',
                                fontWeight: '500',
                                marginBottom: '10px'
                              }}>
                                Prize: {item.data.prize}
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div style={{
                          marginTop: '15px',
                          paddingTop: '15px',
                          borderTop: '1px solid #eee',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}>
                          <span style={{
                            fontSize: '12px',
                            color: '#95a5a6'
                          }}>
                            Click to view in {item.category}
                          </span>
                          <button style={{
                            padding: '5px 15px',
                            backgroundColor: '#4a6fa5',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            fontSize: '12px',
                            cursor: 'pointer'
                          }}>
                            Go →
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                }
              </div>
            </div>
          )}
        </>
      ) : searchQuery ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '60px 20px',
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}>
          <div style={{ 
            fontSize: '60px',
            color: '#ddd',
            marginBottom: '20px'
          }}>
            🔍
          </div>
          <h4 style={{ 
            color: '#666', 
            marginBottom: '15px',
            fontSize: '24px'
          }}>
            No results found for "{searchQuery}"
          </h4>
          <p style={{ 
            color: '#999', 
            fontSize: '16px',
            marginBottom: '25px'
          }}>
            Try searching for:
          </p>
          <div style={{ 
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px',
            justifyContent: 'center',
            maxWidth: '600px',
            margin: '0 auto'
          }}>
            {Object.values(sidebarSections).map(section => (
              <button
                key={section.route}
                onClick={() => navigate(section.route)}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#f8f9fa',
                  color: '#4a6fa5',
                  border: '1px solid #ddd',
                  borderRadius: '20px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#4a6fa5';
                  e.currentTarget.style.color = 'white';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#f8f9fa';
                  e.currentTarget.style.color = '#4a6fa5';
                }}
              >
                {section.icon} {section.name}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ 
          textAlign: 'center', 
          padding: '60px 20px',
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}>
          <div style={{ 
            fontSize: '60px',
            color: '#ddd',
            marginBottom: '20px'
          }}>
            🔍
          </div>
          <h4 style={{ 
            color: '#666', 
            marginBottom: '15px',
            fontSize: '24px'
          }}>
            Start Searching
          </h4>
          <p style={{ 
            color: '#999', 
            fontSize: '16px',
            marginBottom: '25px'
          }}>
            Search for products, lucky draws, schemes, or ECB services
          </p>
          
          {/* Quick Links to Main Sections */}
          <div style={{ 
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '20px',
            maxWidth: '800px',
            margin: '0 auto'
          }}>
            {Object.values(sidebarSections).map(section => (
              <div
                key={section.route}
                onClick={() => navigate(section.route)}
                style={{
                  backgroundColor: '#f8f9fa',
                  padding: '25px',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  border: '2px solid transparent',
                  textAlign: 'center'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#e8eef5';
                  e.currentTarget.style.borderColor = '#4a6fa5';
                  e.currentTarget.style.transform = 'translateY(-3px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#f8f9fa';
                  e.currentTarget.style.borderColor = 'transparent';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div style={{ 
                  fontSize: '40px',
                  marginBottom: '15px'
                }}>
                  {section.icon}
                </div>
                <h5 style={{ 
                  margin: '0',
                  color: '#2c3e50',
                  fontSize: '18px'
                }}>
                  {section.name}
                </h5>
                <div style={{ 
                  fontSize: '12px',
                  color: '#666',
                  marginTop: '10px'
                }}>
                  Click to explore
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
};

export default SearchResults;