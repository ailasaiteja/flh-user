import React, { useState } from 'react';
import { useCart } from '../context/CartContext';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  const [isBuyingNow, setIsBuyingNow] = useState(false);

  // Function to explore product details
  const handleExploreProduct = () => {
    console.log(`Exploring product: ${product.name}`);
    
    // Dispatch event to show product details
    const event = new CustomEvent('explore-product', {
      detail: {
        productId: product.id,
        productName: product.name,
        product: product
      }
    });
    window.dispatchEvent(event);
    
    // Update URL hash
    window.location.hash = `product-${product.id}`;
    
    // Store in localStorage
    localStorage.setItem('exploringProductId', product.id);
    localStorage.setItem('exploringProductName', product.name);
  };

  const handleAddToCart = () => {
    setIsAdding(true);
    addToCart({ ...product, quantity: 1 });
    
    setTimeout(() => {
      setIsAdding(false);
    }, 500);
  };

  const handleBuyNow = () => {
    setIsBuyingNow(true);
    
    // Add to cart
    addToCart({ ...product, quantity: 1 });
    
    // Navigate to cart
    setTimeout(() => {
      setIsBuyingNow(false);
      
      // Trigger cart open event
      const event = new CustomEvent('open-cart', {
        detail: {
          product: product,
          action: 'buy-now'
        }
      });
      window.dispatchEvent(event);
      
      // Show cart or navigate to checkout
      console.log('Opening cart for checkout...');
      
    }, 500);
  };

  return (
    <div 
      style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        overflow: 'hidden',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
        cursor: 'pointer',
        height: '100%',
        display: 'flex',
        flexDirection: 'column'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-5px)';
        e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.15)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
      }}
    >
      {/* Product Image with Explore Click */}
      <div 
        style={{
          height: '200px',
          overflow: 'hidden',
          position: 'relative',
          cursor: 'pointer'
        }}
        onClick={handleExploreProduct}
      >
        <img
          src={product.image}
          alt={product.name}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.5s ease'
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        />
        
        {/* Explore Overlay */}
        <div 
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.3)',
            opacity: 0,
            transition: 'opacity 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
          onMouseLeave={(e) => e.currentTarget.style.opacity = '0'}
        >
          <span style={{
            color: 'white',
            backgroundColor: 'rgba(74, 111, 165, 0.9)',
            padding: '8px 16px',
            borderRadius: '20px',
            fontSize: '14px',
            fontWeight: 'bold'
          }}>
            Click to Explore
          </span>
        </div>
        
        {/* Discount Badge */}
        {product.discount > 0 && (
          <div style={{
            position: 'absolute',
            top: '15px',
            left: '15px',
            backgroundColor: '#e74c3c',
            color: 'white',
            padding: '4px 10px',
            borderRadius: '20px',
            fontSize: '12px',
            fontWeight: 'bold'
          }}>
            {product.discount}% OFF
          </div>
        )}
        
        {/* Category Badge */}
        <div style={{
          position: 'absolute',
          top: '15px',
          right: '15px',
          backgroundColor: 'rgba(74, 111, 165, 0.9)',
          color: 'white',
          padding: '4px 10px',
          borderRadius: '20px',
          fontSize: '12px',
          fontWeight: 'bold'
        }}>
          {product.category}
        </div>
      </div>
      
      {/* Product Info */}
      <div style={{ 
        padding: '20px', 
        flex: 1,
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Product Name - Click to Explore */}
        <h4 
          style={{
            margin: '0 0 10px 0',
            fontSize: '18px',
            color: '#4a6fa5',
            fontWeight: '600',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            cursor: 'pointer',
            textDecoration: 'underline'
          }}
          onClick={handleExploreProduct}
          title="Click to explore product details"
        >
          {product.name}
        </h4>
        
        {/* Description */}
        <p style={{
          color: '#666',
          fontSize: '14px',
          margin: '0 0 15px 0',
          height: '40px',
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          flex: 1
        }}>
          {product.description}
        </p>
        
        {/* Price Section */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          marginBottom: '15px' 
        }}>
          <span style={{
            fontSize: '24px',
            fontWeight: 'bold',
            color: '#2c3e50'
          }}>
            ₹{product.price.toLocaleString()}
          </span>
          
          {product.originalPrice && product.originalPrice > product.price && (
            <span style={{
              marginLeft: '10px',
              fontSize: '16px',
              color: '#999',
              textDecoration: 'line-through'
            }}>
              ₹{product.originalPrice.toLocaleString()}
            </span>
          )}
          
          <span style={{
            marginLeft: 'auto',
            fontSize: '12px',
            color: '#27ae60',
            fontWeight: 'bold'
          }}>
            ⭐ {product.rating}
          </span>
        </div>
        
        {/* Action Buttons */}
        <div style={{
          display: 'flex',
          gap: '10px',
          marginTop: 'auto'
        }}>
          {/* Add to Cart Button */}
          <button
            onClick={handleAddToCart}
            disabled={isAdding || !product.inStock}
            style={{
              flex: 1,
              padding: '12px',
              backgroundColor: isAdding ? '#7a9bc5' : (product.inStock ? '#4a6fa5' : '#95a5a6'),
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: product.inStock ? 'pointer' : 'not-allowed',
              transition: 'all 0.3s',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '8px'
            }}
            onMouseEnter={(e) => {
              if (product.inStock && !isAdding) {
                e.currentTarget.style.backgroundColor = '#3a5a85';
              }
            }}
            onMouseLeave={(e) => {
              if (product.inStock && !isAdding) {
                e.currentTarget.style.backgroundColor = '#4a6fa5';
              }
            }}
          >
            {isAdding ? (
              <>
                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                Adding...
              </>
            ) : product.inStock ? (
              <>
                <span>🛒</span>
                Add to Cart
              </>
            ) : (
              'Out of Stock'
            )}
          </button>
          
          {/* Buy Now Button */}
          <button
            onClick={handleBuyNow}
            disabled={isBuyingNow || !product.inStock}
            style={{
              flex: 1,
              padding: '12px',
              backgroundColor: isBuyingNow ? '#27ae60' : (product.inStock ? '#2ecc71' : '#95a5a6'),
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: product.inStock ? 'pointer' : 'not-allowed',
              transition: 'all 0.3s',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '8px'
            }}
            onMouseEnter={(e) => {
              if (product.inStock && !isBuyingNow) {
                e.currentTarget.style.backgroundColor = '#27ae60';
              }
            }}
            onMouseLeave={(e) => {
              if (product.inStock && !isBuyingNow) {
                e.currentTarget.style.backgroundColor = '#2ecc71';
              }
            }}
          >
            {isBuyingNow ? (
              <>
                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                Processing...
              </>
            ) : product.inStock ? (
              'Buy Now'
            ) : (
              'Out of Stock'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;