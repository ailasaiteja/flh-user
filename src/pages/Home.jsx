import React, { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import { FaTag, FaTicketAlt, FaGift, FaPercent, FaShoppingBag, FaFacebook, FaTwitter, FaInstagram, FaLinkedin, FaCcVisa, FaCcMastercard, FaCcPaypal, FaCcAmex } from 'react-icons/fa';

// Updated SLIDES array with new images matching each theme
const SLIDES = [
  {
    id: 'electronics',
    title: "Electronic Lucky Draws",
    description: "Win exciting electronic prizes and gadgets",
    image: "https://images.unsplash.com/photo-1533105079780-92b9be482077?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80",
    color: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    route: '/electronic-products',
    targetSection: 'electronics',
    icon: <FaTicketAlt />
  },
  {
    id: 'ecb',
    title: "ECB Services",
    description: "Access digital banking and financial services",
    image: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80",
    color: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
    route: '/ecb',
    targetSection: 'ecb',
    icon: <FaGift />
  },
  {
    id: 'schemes',
    title: "My Schemes",
    description: "Explore various benefit schemes and programs",
    image: "https://images.unsplash.com/photo-1589652717521-10c0d092dea9?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80",
    color: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
    route: '/schemes',
    targetSection: 'schemes',
    icon: <FaPercent />
  },
  {
    id: 'products',
    title: "Product Store",
    description: "Shop exclusive products with amazing deals",
    image: "https://images.unsplash.com/photo-1472851294608-062f824d29cc?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80",
    color: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
    route: '/all-products',
    targetSection: 'products',
    icon: <FaShoppingBag />
  }
];

// Special Offers for each category - Simplified
const OFFERS = [
  {
    id: 1,
    category: "electronics",
    title: "Lucky Draw",
    discount: "50% OFF",
    code: "LUCKY50",
    icon: <FaTicketAlt />,
    color: "#667eea",
  },
  {
    id: 2,
    category: "ecb",
    title: "ECB Cashback",
    discount: "₹500 OFF",
    code: "ECB500",
    icon: <FaGift />,
    color: "#f5576c",
  },
  {
    id: 3,
    category: "schemes",
    title: "Scheme Discount",
    discount: "30% OFF",
    code: "SCHEME30",
    icon: <FaPercent />,
    color: "#00f2fe",
  },
  {
    id: 4,
    category: "products",
    title: "Product Sale",
    discount: "Buy 1 Get 1",
    code: "BOGO100",
    icon: <FaShoppingBag />,
    color: "#43e97b",
  }
];

const Home = ({ userData }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    // Auto slide rotation
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  const handleNavigation = (route) => {
    // Navigate to the specific route/page
    window.location.href = route;
  };

  const copyCouponCode = (code) => {
    navigator.clipboard.writeText(code);
    alert(`Coupon code ${code} copied to clipboard!`);
  };

  return (
    <div className="container-fluid p-0">
      {/* Banner Slideshow */}
      <div style={{
        position: 'relative',
        height: '450px',
        overflow: 'hidden',
        marginBottom: '30px',
        borderRadius: '15px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.15)'
      }}>
        {SLIDES.map((slide, index) => (
          <div
            key={index}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              opacity: index === currentSlide ? 1 : 0,
              transition: 'opacity 1s ease-in-out',
              background: slide.color,
              display: 'flex',
              alignItems: 'center',
              padding: '0 40px'
            }}
          >
            <div className="row w-100 align-items-center">
              <div className="col-md-6 text-white">
                <div style={{ 
                  fontSize: '36px', 
                  marginBottom: '15px',
                  display: 'inline-block',
                  background: 'rgba(255,255,255,0.2)',
                  padding: '10px 15px',
                  borderRadius: '10px'
                }}>
                  {slide.icon}
                </div>
                <h1 style={{ fontSize: '42px', fontWeight: 'bold', marginBottom: '20px' }}>
                  {slide.title}
                </h1>
                <p style={{ fontSize: '18px', marginBottom: '30px', opacity: 0.9 }}>
                  {slide.description}
                </p>
                <button 
                  style={{
                    background: 'white',
                    color: slide.color.split(' ')[2],
                    border: 'none',
                    padding: '12px 30px',
                    borderRadius: '8px',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onClick={() => handleNavigation(slide.route)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 5px 15px rgba(0,0,0,0.2)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  Explore Now
                </button>
              </div>
              <div className="col-md-6">
                <div style={{
                  position: 'relative',
                  height: '320px',
                  borderRadius: '20px',
                  overflow: 'hidden',
                  boxShadow: '0 15px 35px rgba(0,0,0,0.3)'
                }}>
                  <img 
                    src={slide.image} 
                    alt={slide.title}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                  />
                  <div style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    background: 'linear-gradient(to top, rgba(0,0,0,0.5), transparent)',
                    color: 'white',
                    padding: '20px',
                    fontSize: '14px'
                  }}>
                    <strong>{slide.title}</strong> - {slide.description}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Navigation arrows */}
        <button
          onClick={prevSlide}
          style={{
            position: 'absolute',
            top: '50%',
            left: '15px',
            transform: 'translateY(-50%)',
            background: 'rgba(255,255,255,0.2)',
            border: 'none',
            color: 'white',
            fontSize: '20px',
            width: '45px',
            height: '45px',
            borderRadius: '50%',
            cursor: 'pointer',
            zIndex: 10,
            backdropFilter: 'blur(5px)'
          }}
        >
          ‹
        </button>
        <button
          onClick={nextSlide}
          style={{
            position: 'absolute',
            top: '50%',
            right: '15px',
            transform: 'translateY(-50%)',
            background: 'rgba(255,255,255,0.2)',
            border: 'none',
            color: 'white',
            fontSize: '20px',
            width: '45px',
            height: '45px',
            borderRadius: '50%',
            cursor: 'pointer',
            zIndex: 10,
            backdropFilter: 'blur(5px)'
          }}
        >
          ›
        </button>

        {/* Dots indicator */}
        <div style={{
          position: 'absolute',
          bottom: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: '10px',
          zIndex: 10
        }}>
          {SLIDES.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                border: 'none',
                background: index === currentSlide ? 'white' : 'rgba(255,255,255,0.5)',
                cursor: 'pointer',
                transition: 'background 0.3s'
              }}
            />
          ))}
        </div>
      </div>

      {/* Quick Navigation Cards - Removed photos */}
      <div style={{ padding: '0 20px', marginBottom: '40px' }}>
        <h3 style={{ 
          color: '#2c3e50', 
          marginBottom: '25px',
          textAlign: 'center',
          fontSize: '28px'
        }}>
          Quick Access
        </h3>
        
        <div className="row">
          {SLIDES.map((slide, index) => (
            <div key={index} className="col-md-3 col-sm-6 mb-4">
              <div 
                style={{
                  background: 'white',
                  borderRadius: '15px',
                  padding: '30px 20px',
                  boxShadow: '0 5px 15px rgba(0,0,0,0.08)',
                  textAlign: 'center',
                  height: '100%',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  border: `2px solid ${slide.color.split(' ')[2]}`
                }}
                onClick={() => handleNavigation(slide.route)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-5px)';
                  e.currentTarget.style.boxShadow = '0 10px 25px rgba(0,0,0,0.15)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 5px 15px rgba(0,0,0,0.08)';
                }}
              >
                <div style={{
                  fontSize: '48px',
                  marginBottom: '20px',
                  color: slide.color.split(' ')[2]
                }}>
                  {slide.icon}
                </div>
                <h4 style={{
                  color: '#2c3e50',
                  marginBottom: '10px',
                  fontSize: '20px',
                  fontWeight: '600'
                }}>
                  {slide.title}
                </h4>
                <p style={{
                  color: '#666',
                  fontSize: '14px',
                  marginBottom: '25px',
                  minHeight: '60px'
                }}>
                  {slide.description}
                </p>
                
                <button 
                  style={{
                    background: slide.color.split(' ')[2],
                    color: 'white',
                    border: 'none',
                    padding: '10px 25px',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    width: '100%',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 5px 15px rgba(0,0,0,0.2)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  Go to {slide.title.split(' ')[0]}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Special Offers Section - Simplified */}
      <div style={{ 
        padding: '30px 20px',
        marginBottom: '40px',
        background: '#f8f9fa',
        borderRadius: '15px'
      }}>
        <div className="container">
          <div className="text-center mb-4">
            <h4 style={{ 
              color: '#2c3e50', 
              marginBottom: '5px',
              fontSize: '24px',
              fontWeight: 'bold'
            }}>
              <FaTag style={{ marginRight: '10px', color: '#e74c3c' }} />
              Today's Offers
            </h4>
            <p style={{ color: '#666', fontSize: '14px' }}>
              Grab these exclusive coupon codes!
            </p>
          </div>

          <div className="row justify-content-center">
            {OFFERS.map((offer) => (
              <div key={offer.id} className="col-md-2 col-sm-4 col-6 mb-3">
                <div style={{
                  background: 'white',
                  borderRadius: '10px',
                  padding: '15px',
                  height: '100%',
                  boxShadow: '0 3px 10px rgba(0,0,0,0.1)',
                  borderTop: `3px solid ${offer.color}`,
                  transition: 'all 0.3s ease',
                  cursor: 'pointer'
                }}
                onClick={() => handleNavigation(`/${offer.category}`)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-5px)';
                  e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.15)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 3px 10px rgba(0,0,0,0.1)';
                }}>
                  {/* Icon */}
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: `${offer.color}20`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '10px',
                    fontSize: '20px',
                    color: offer.color,
                    margin: '0 auto'
                  }}>
                    {offer.icon}
                  </div>

                  {/* Title */}
                  <div style={{ 
                    fontSize: '12px',
                    color: '#666',
                    marginBottom: '5px',
                    textAlign: 'center',
                    fontWeight: '500'
                  }}>
                    {offer.title}
                  </div>
                  
                  {/* Discount */}
                  <div style={{
                    fontSize: '14px',
                    fontWeight: 'bold',
                    color: offer.color,
                    marginBottom: '10px',
                    textAlign: 'center'
                  }}>
                    {offer.discount}
                  </div>

                  {/* Coupon Code */}
                  <div style={{
                    background: '#f8f9fa',
                    padding: '8px',
                    borderRadius: '6px',
                    textAlign: 'center'
                  }}>
                    <code style={{
                      fontSize: '12px',
                      fontWeight: 'bold',
                      color: '#2c3e50'
                    }}>
                      {offer.code}
                    </code>
                    <div style={{ fontSize: '10px', color: '#95a5a6', marginTop: '3px' }}>
                      Tap to copy
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer style={{
        background: '#2c3e50',
        color: 'white',
        padding: '50px 0 20px'
      }}>
        <div className="container">
          <div className="row">
            <div className="col-md-4 mb-4">
              <h5 style={{ 
                color: 'white', 
                marginBottom: '20px',
                fontSize: '20px'
              }}>
                MyEcommerce
              </h5>
              <p style={{ color: '#bdc3c7', lineHeight: '1.6' }}>
                Your one-stop destination for electronics, schemes, and amazing offers. 
                We provide quality products and services with excellent customer support.
              </p>
              <div style={{ display: 'flex', gap: '15px', marginTop: '20px' }}>
                <a href="#" style={{ color: 'white', fontSize: '20px' }}>
                  <FaFacebook />
                </a>
                <a href="#" style={{ color: 'white', fontSize: '20px' }}>
                  <FaTwitter />
                </a>
                <a href="#" style={{ color: 'white', fontSize: '20px' }}>
                  <FaInstagram />
                </a>
                <a href="#" style={{ color: 'white', fontSize: '20px' }}>
                  <FaLinkedin />
                </a>
              </div>
            </div>

            <div className="col-md-2 col-6 mb-4">
              <h6 style={{ 
                color: 'white', 
                marginBottom: '20px',
                fontSize: '16px',
                fontWeight: 'bold'
              }}>
                Quick Links
              </h6>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {SLIDES.map((slide, index) => (
                  <li key={index} style={{ marginBottom: '10px' }}>
                    <a 
                      href={slide.route} 
                      style={{ color: '#bdc3c7', textDecoration: 'none' }}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigation(slide.route);
                      }}
                    >
                      {slide.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-md-3 col-6 mb-4">
              <h6 style={{ 
                color: 'white', 
                marginBottom: '20px',
                fontSize: '16px',
                fontWeight: 'bold'
              }}>
                Support
              </h6>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                <li style={{ marginBottom: '10px' }}>
                  <a href="/help" style={{ color: '#bdc3c7', textDecoration: 'none' }}>
                    Help Center
                  </a>
                </li>
                <li style={{ marginBottom: '10px' }}>
                  <a href="/contact" style={{ color: '#bdc3c7', textDecoration: 'none' }}>
                    Contact Us
                  </a>
                </li>
                <li style={{ marginBottom: '10px' }}>
                  <a href="/privacy" style={{ color: '#bdc3c7', textDecoration: 'none' }}>
                    Privacy Policy
                  </a>
                </li>
                <li style={{ marginBottom: '10px' }}>
                  <a href="/terms" style={{ color: '#bdc3c7', textDecoration: 'none' }}>
                    Terms of Service
                  </a>
                </li>
              </ul>
            </div>

            <div className="col-md-3 mb-4">
              <h6 style={{ 
                color: 'white', 
                marginBottom: '20px',
                fontSize: '16px',
                fontWeight: 'bold'
              }}>
                Contact Info
              </h6>
              <ul style={{ listStyle: 'none', padding: 0, color: '#bdc3c7' }}>
                <li style={{ marginBottom: '10px' }}>
                  📧 support@myecommerce.com
                </li>
                <li style={{ marginBottom: '10px' }}>
                  📞 +91 9876543210
                </li>
                <li style={{ marginBottom: '10px' }}>
                  🏢 123 Business Street, Mumbai, India
                </li>
              </ul>
            </div>
          </div>

          {/* Payment Methods */}
          <div style={{
            borderTop: '1px solid #34495e',
            paddingTop: '20px',
            marginTop: '30px',
            textAlign: 'center'
          }}>
            <h6 style={{ 
              color: 'white', 
              marginBottom: '15px',
              fontSize: '14px'
            }}>
              We Accept
            </h6>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', flexWrap: 'wrap' }}>
              <FaCcVisa style={{ fontSize: '30px', color: '#bdc3c7' }} />
              <FaCcMastercard style={{ fontSize: '30px', color: '#bdc3c7' }} />
              <FaCcPaypal style={{ fontSize: '30px', color: '#bdc3c7' }} />
              <FaCcAmex style={{ fontSize: '30px', color: '#bdc3c7' }} />
            </div>
          </div>

          {/* Copyright */}
          <div style={{
            borderTop: '1px solid #34495e',
            paddingTop: '20px',
            marginTop: '20px',
            textAlign: 'center',
            color: '#95a5a6',
            fontSize: '14px'
          }}>
            <p>© {new Date().getFullYear()} MyEcommerce. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;