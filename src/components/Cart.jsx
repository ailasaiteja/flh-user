// src/components/Cart.js
import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';

const Cart = ({ onClose }) => {
  const { 
    cartItems, 
    removeFromCart, 
    updateQuantity, 
    clearCart, 
    getCartTotal,
    cartCount 
  } = useCart();
  
  const navigate = useNavigate();
  const [isCheckout, setIsCheckout] = useState(false);

  // Unified navigation to products
  const navigateToProducts = () => {
    // Close cart first
    if (onClose) onClose();
    
    // Navigate to products route
    navigate('/products');
    
    // Trigger a single event for any components listening
    const event = new CustomEvent('activate-section', {
      detail: {
        section: 'products',
        from: 'cart',
        timestamp: new Date().toISOString()
      }
    });
    window.dispatchEvent(event);
    
    // Store in session storage for persistence
    sessionStorage.setItem('activeSection', 'products');
  };

  const handleCheckout = () => {
    setIsCheckout(true);
    
    setTimeout(() => {
      alert('Order placed successfully! Total: ₹' + getCartTotal().toLocaleString());
      clearCart();
      if (onClose) onClose();
      navigate('/home');
      setIsCheckout(false);
    }, 1500);
  };

  // Use the unified function for both continue shopping buttons
  const handleContinueShopping = () => {
    navigateToProducts();
  };

  const handleEmptyCartContinue = () => {
    navigateToProducts();
  };

  if (cartItems.length === 0) {
    return (
      <div style={{
        position: 'fixed',
        top: '60px',
        right: '20px',
        width: '350px',
        backgroundColor: 'white',
        borderRadius: '12px',
        boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
        zIndex: 1000,
        padding: '20px'
      }}>
        <div style={{ textAlign: 'center', padding: '40px 20px' }}>
          <div style={{
            fontSize: '60px',
            color: '#ddd',
            marginBottom: '20px'
          }}>
            🛒
          </div>
          <h4 style={{ color: '#666', marginBottom: '10px' }}>Your cart is empty</h4>
          <p style={{ color: '#999', fontSize: '14px' }}>
            Add some products to get started
          </p>
          <button
            onClick={handleEmptyCartContinue}
            style={{
              marginTop: '20px',
              padding: '10px 20px',
              backgroundColor: '#4a6fa5',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      position: 'fixed',
      top: '60px',
      right: '20px',
      width: '400px',
      backgroundColor: 'white',
      borderRadius: '12px',
      boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
      zIndex: 1000,
      maxHeight: '80vh',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Cart Header */}
      <div style={{
        padding: '20px',
        borderBottom: '1px solid #eee',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <h4 style={{ margin: 0, color: '#333' }}>Shopping Cart</h4>
          <p style={{ margin: '5px 0 0 0', color: '#666', fontSize: '14px' }}>
            {cartCount} item{cartCount !== 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={clearCart}
          style={{
            backgroundColor: 'transparent',
            color: '#e74c3c',
            border: '1px solid #e74c3c',
            padding: '6px 12px',
            borderRadius: '4px',
            fontSize: '13px',
            cursor: 'pointer'
          }}
        >
          Clear All
        </button>
      </div>
      
      {/* Cart Items */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '20px'
      }}>
        {cartItems.map(item => (
          <div key={item.id} style={{
            display: 'flex',
            alignItems: 'center',
            padding: '15px 0',
            borderBottom: '1px solid #f5f5f5',
            gap: '15px'
          }}>
            {/* Product Image */}
            <img
              src={item.image}
              alt={item.name}
              style={{
                width: '60px',
                height: '60px',
                objectFit: 'cover',
                borderRadius: '8px'
              }}
            />
            
            {/* Product Info */}
            <div style={{ flex: 1 }}>
              <h6 style={{ margin: '0 0 5px 0', fontSize: '14px' }}>
                {item.name}
              </h6>
              <p style={{ margin: 0, color: '#4a6fa5', fontWeight: 'bold' }}>
                ₹{item.price.toLocaleString()}
              </p>
            </div>
            
            {/* Quantity Controls */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <button
                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  backgroundColor: '#f8f9fa',
                  border: '1px solid #ddd',
                  cursor: 'pointer'
                }}
              >
                -
              </button>
              <span style={{ minWidth: '20px', textAlign: 'center' }}>
                {item.quantity}
              </span>
              <button
                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  backgroundColor: '#f8f9fa',
                  border: '1px solid #ddd',
                  cursor: 'pointer'
                }}
              >
                +
              </button>
            </div>
            
            {/* Remove Button */}
            <button
              onClick={() => removeFromCart(item.id)}
              style={{
                backgroundColor: 'transparent',
                border: 'none',
                color: '#e74c3c',
                cursor: 'pointer',
                fontSize: '18px'
              }}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      
      {/* Cart Footer */}
      <div style={{
        padding: '20px',
        borderTop: '1px solid #eee',
        backgroundColor: '#f8f9fa'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '20px'
        }}>
          <span style={{ color: '#666' }}>Subtotal</span>
          <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#333' }}>
            ₹{getCartTotal().toLocaleString()}
          </span>
        </div>
        
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={handleContinueShopping}
            style={{
              flex: 1,
              padding: '12px',
              backgroundColor: 'transparent',
              color: '#4a6fa5',
              border: '2px solid #4a6fa5',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            Continue Shopping
          </button>
          
          <button
            onClick={handleCheckout}
            disabled={isCheckout}
            style={{
              flex: 1,
              padding: '12px',
              backgroundColor: isCheckout ? '#7a9bc5' : '#4a6fa5',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: '600',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '10px'
            }}
          >
            {isCheckout ? (
              <>
                <span style={{
                  width: '16px',
                  height: '16px',
                  border: '2px solid rgba(255,255,255,0.3)',
                  borderTopColor: 'white',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite',
                  display: 'inline-block'
                }}></span>
                Processing...
              </>
            ) : (
              'Checkout Now'
            )}
          </button>
        </div>
        
        <p style={{
          textAlign: 'center',
          fontSize: '12px',
          color: '#999',
          marginTop: '15px'
        }}>
          Free shipping on orders above ₹5000
        </p>
      </div>
      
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

export default Cart;