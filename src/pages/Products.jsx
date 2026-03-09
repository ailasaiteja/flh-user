import React, { useState, useEffect } from 'react';
import { FaShoppingCart, FaEye, FaTimes, FaRupeeSign, FaStar, FaTruck, FaShieldAlt, FaCreditCard, FaWallet } from 'react-icons/fa';
import { makePaymentFromWallet, userWallet } from '../data/walletData';

const productsData = [
  {
    id: 1,
    name: "Smartphone X1",
    category: "Electronics",
    price: 15999,
    description: "Latest smartphone with 128GB storage, 6GB RAM",
    detailedDescription: "Experience the latest in smartphone technology with our Smartphone X1. Features include a 6.5-inch AMOLED display, 48MP triple camera, 5000mAh battery, and fast charging support.",
    features: ["6.5-inch AMOLED", "48MP Camera", "128GB Storage", "Fast Charging"],
    specifications: {
      display: "6.5-inch AMOLED",
      camera: "48MP + 8MP + 2MP",
      battery: "5000mAh",
      storage: "128GB",
      ram: "6GB"
    },
    image: "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=400&h=300&fit=crop",
    stock: 25,
    rating: 4.5,
    reviews: 128,
    tags: ["Electronics", "Mobile", "Smartphone"]
  },
  {
    id: 2,
    name: "Laptop Pro 15",
    category: "Electronics",
    price: 54999,
    description: "15-inch laptop with Intel i7 processor, 16GB RAM",
    detailedDescription: "Powerful laptop for professionals and students. Features Intel i7 processor, 16GB RAM, 512GB SSD, NVIDIA graphics, and 15.6-inch FHD display.",
    features: ["Intel i7", "16GB RAM", "512GB SSD", "NVIDIA Graphics"],
    specifications: {
      processor: "Intel i7 11th Gen",
      ram: "16GB DDR4",
      storage: "512GB SSD",
      graphics: "NVIDIA GTX 1650",
      display: "15.6-inch FHD"
    },
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=300&fit=crop",
    stock: 15,
    rating: 4.7,
    reviews: 89,
    tags: ["Electronics", "Laptop", "Computer"]
  },
  {
    id: 3,
    name: "Wireless Headphones",
    category: "Audio",
    price: 3999,
    description: "Noise cancelling wireless headphones with 30hr battery",
    detailedDescription: "Premium wireless headphones with active noise cancellation, 30-hour battery life, Bluetooth 5.0, and comfortable over-ear design.",
    features: ["Noise Cancelling", "30hr Battery", "Bluetooth 5.0", "Foldable"],
    specifications: {
      battery: "30 hours",
      connectivity: "Bluetooth 5.0",
      noiseCancellation: "Active",
      weight: "250g",
      charging: "USB-C"
    },
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop",
    stock: 50,
    rating: 4.3,
    reviews: 256,
    tags: ["Audio", "Headphones", "Wireless"]
  },
  {
    id: 4,
    name: "Smart Watch Pro",
    category: "Wearables",
    price: 8999,
    description: "Smart watch with heart rate monitor and GPS",
    detailedDescription: "Advanced smartwatch with heart rate monitoring, GPS tracking, sleep analysis, waterproof design, and 7-day battery life.",
    features: ["Heart Rate Monitor", "GPS", "Sleep Tracking", "Waterproof"],
    specifications: {
      display: "1.4-inch AMOLED",
      battery: "7 days",
      waterResistance: "5 ATM",
      sensors: "Heart Rate, GPS, Accelerometer",
      connectivity: "Bluetooth, WiFi"
    },
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=300&fit=crop",
    stock: 35,
    rating: 4.6,
    reviews: 167,
    tags: ["Wearables", "Smart Watch", "Fitness"]
  },
  {
    id: 5,
    name: "DSLR Camera Kit",
    category: "Camera",
    price: 42999,
    description: "Professional DSLR camera with 18-55mm lens",
    detailedDescription: "Professional DSLR camera kit perfect for beginners and enthusiasts. Includes 24.2MP sensor, 18-55mm lens, tripod, and camera bag.",
    features: ["24.2MP Sensor", "Full HD Video", "WiFi Connectivity", "Kit Lens"],
    specifications: {
      sensor: "24.2MP APS-C",
      video: "Full HD 1080p",
      lens: "18-55mm f/3.5-5.6",
      iso: "100-25600",
      display: "3-inch LCD"
    },
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&h=300&fit=crop",
    stock: 12,
    rating: 4.8,
    reviews: 74,
    tags: ["Camera", "DSLR", "Photography"]
  },
  {
    id: 6,
    name: "Gaming Console",
    category: "Gaming",
    price: 34999,
    description: "Next-gen gaming console with 1TB storage",
    detailedDescription: "Experience next-generation gaming with 4K resolution, ray tracing, 1TB SSD storage, and exclusive game titles.",
    features: ["4K Gaming", "Ray Tracing", "1TB SSD", "Backward Compatible"],
    specifications: {
      storage: "1TB SSD",
      resolution: "4K UHD",
      rayTracing: "Yes",
      controller: "Wireless",
      games: "Backward Compatible"
    },
    image: "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=400&h=300&fit=crop",
    stock: 8,
    rating: 4.9,
    reviews: 203,
    tags: ["Gaming", "Console", "Entertainment"]
  }
];

// Static products
export const staticProducts = [
  {
    id: 1001,
    name: "Tablet Mini",
    category: "Electronics",
    price: 19999,
    description: "8-inch tablet with 64GB storage",
    isStatic: true
  },
  {
    id: 1002,
    name: "Bluetooth Speaker",
    category: "Audio",
    price: 2999,
    description: "Portable Bluetooth speaker with 20W output",
    isStatic: true
  }
];

const Products = () => {
  const [products, setProducts] = useState([...productsData, ...staticProducts]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'detail'
  const [purchaseModal, setPurchaseModal] = useState(false);
  const [wallet, setWallet] = useState(userWallet);
  const [activeCategory, setActiveCategory] = useState('all');
  const [purchaseData, setPurchaseData] = useState({
    quantity: 1,
    paymentMethod: 'wallet'
  });
  const [userPurchases, setUserPurchases] = useState([]);
  const [sortBy, setSortBy] = useState('price');
  const [searchTerm, setSearchTerm] = useState('');

  const categories = ['all', 'Electronics', 'Audio', 'Wearables', 'Camera', 'Gaming', 'Home'];

  // Helper function to add entry to MyEntries
  const addNewEntry = (entry) => {
    try {
      // Get existing entries from localStorage
      const existingEntries = JSON.parse(localStorage.getItem('userEntries') || '[]');
      
      // Create new entry with unique ID and timestamp
      const newEntry = {
        id: Date.now(),
        date: new Date().toISOString().split('T')[0],
        timestamp: new Date().toISOString(),
        ...entry
      };
      
      // Add to beginning of array (most recent first)
      const updatedEntries = [newEntry, ...existingEntries];
      
      // Save to localStorage
      localStorage.setItem('userEntries', JSON.stringify(updatedEntries));
      
      console.log('✅ New entry added:', newEntry);
      return newEntry;
    } catch (error) {
      console.error('❌ Error adding entry:', error);
      return null;
    }
  };

  // Helper function to generate reference
  const getEntryReference = (category) => {
    const prefixMap = {
      'electronics': 'ELD',
      'lucky-draw': 'LD',
      'ecb': 'ECB',
      'scheme': 'SCH',
      'products': 'PRD'
    };
    
    const prefix = prefixMap[category] || 'ENT';
    const randomNum = Date.now().toString().slice(-6);
    
    return `${prefix}-${randomNum}`;
  };

  // Load user purchases from localStorage
  useEffect(() => {
    const savedPurchases = localStorage.getItem('productPurchases');
    if (savedPurchases) {
      setUserPurchases(JSON.parse(savedPurchases));
    }
  }, []);

  // Save purchases to localStorage
  useEffect(() => {
    if (userPurchases.length > 0) {
      localStorage.setItem('productPurchases', JSON.stringify(userPurchases));
    }
  }, [userPurchases]);

  // Sync wallet with centralized wallet
  useEffect(() => {
    setWallet({ ...userWallet });
  }, []);

  // Filter products
  const filteredProducts = activeCategory === 'all' 
    ? products.filter(product => 
        searchTerm === '' || 
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : products.filter(product => 
        product.category.toLowerCase() === activeCategory.toLowerCase() &&
        (searchTerm === '' || 
         product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
         product.description.toLowerCase().includes(searchTerm.toLowerCase()))
      );

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch(sortBy) {
      case 'price':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      case 'rating':
        return b.rating - a.rating;
      case 'name':
        return a.name.localeCompare(b.name);
      default:
        return 0;
    }
  });

  const handleViewDetails = (product) => {
    setSelectedProduct(product);
    setViewMode('detail');
  };

  const handlePurchaseClick = (product) => {
    setSelectedProduct(product);
    setPurchaseModal(true);
  };

  const handlePurchaseSubmit = (e) => {
    e.preventDefault();
    
    const totalCost = selectedProduct.price * purchaseData.quantity;
    
    try {
      // Make payment from centralized wallet
      makePaymentFromWallet(
        totalCost,
        `Product Purchase: ${selectedProduct.name} (${purchaseData.quantity} units)`,
        'product'
      );

      const purchase = {
        id: `PROD${Date.now()}`,
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        quantity: purchaseData.quantity,
        unitPrice: selectedProduct.price,
        totalCost: totalCost,
        date: new Date().toISOString(),
        status: 'Processing',
        estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      };

      // Add to user purchases
      const newPurchases = [purchase, ...userPurchases];
      setUserPurchases(newPurchases);

      // Add entry to MyEntries
      addNewEntry({
        title: selectedProduct.name,
        type: 'Product Purchase',
        category: 'products',
        status: 'Ordered',
        amount: totalCost,
        quantity: purchaseData.quantity,
        reference: getEntryReference('products')
      });

      // Update product stock (simulate)
      setProducts(prevProducts => 
        prevProducts.map(product => 
          product.id === selectedProduct.id 
            ? { ...product, stock: Math.max(0, product.stock - purchaseData.quantity) }
            : product
        )
      );

      // Update local wallet state
      setWallet({ ...userWallet });

      // Reset form
      setPurchaseModal(false);
      setPurchaseData({
        quantity: 1,
        paymentMethod: 'wallet'
      });

      // Show success message
      alert(`✅ Purchase successful!\n\n• Product: ${selectedProduct.name}\n• Quantity: ${purchaseData.quantity}\n• Total Cost: ₹${totalCost}\n• Order ID: ${purchase.id}\n• Estimated Delivery: ${purchase.estimatedDelivery}\n• Entry added to My Entries page`);

    } catch (error) {
      alert('❌ Payment failed: ' + error.message);
    }
  };

  const calculateTotalCost = () => {
    if (!selectedProduct) return 0;
    return selectedProduct.price * purchaseData.quantity;
  };

  const getBadgeColor = (category) => {
    const colors = {
      electronics: '#3498db',
      audio: '#e74c3c',
      wearables: '#2ecc71',
      camera: '#f39c12',
      gaming: '#9b59b6',
      home: '#1abc9c'
    };
    return colors[category.toLowerCase()] || '#95a5a6';
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN').format(price);
  };

  return (
    <div style={{ padding: '20px' }}>
      {/* Header */}
      <div style={{ 
        backgroundColor: '#2ecc71', 
        color: 'white', 
        padding: '30px', 
        borderRadius: '12px',
        marginBottom: '30px',
        backgroundImage: 'linear-gradient(135deg, #2ecc71 0%, #27ae60 100%)'
      }}>
        <h1 style={{ margin: 0, fontSize: '36px', display: 'flex', alignItems: 'center', gap: '15px' }}>
          <FaShoppingCart /> Products Store
        </h1>
        <p style={{ margin: '10px 0 0 0', fontSize: '18px', opacity: 0.9 }}>
          Shop amazing products using your wallet balance
        </p>
      </div>


      {/* Controls */}
      <div style={{
        backgroundColor: 'white',
        padding: '20px',
        borderRadius: '12px',
        marginBottom: '30px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
      }}>
        <div className="row" style={{ marginBottom: '20px' }}>
          <div className="col-md-6">
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#000000' }}>
                Search Products
              </label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  fontSize: '16px',
                  backgroundColor: 'white',
                  color: '#333'
                }}
                placeholder="Search by name, category, or description..."
              />
            </div>
          </div>
          <div className="col-md-6">
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#000000' }}>
                Sort By
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  fontSize: '16px',
                  backgroundColor: 'white',
                  color: '#333'
                }}
              >
                <option value="price">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rating</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter */}
        <h6 style={{ textAlign: 'left', marginBottom: '10px', color: '#000000' }}>Filter by Category</h6>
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
                textTransform: 'capitalize'
              }}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      {viewMode === 'grid' && (
        <div className="row">
          {sortedProducts.map(product => (
            <div key={product.id} className="col-md-4 mb-4">
              <div style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                overflow: 'hidden',
                boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
                transition: 'transform 0.3s',
                height: '100%',
                border: `1px solid ${getBadgeColor(product.category)}20`
              }}>
                {/* Product Image */}
                <div style={{
                  height: '200px',
                  overflow: 'hidden',
                  position: 'relative'
                }}>
                  <img
                    src={product.image}
                    alt={product.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                  />
                  <div style={{
                    position: 'absolute',
                    top: '15px',
                    right: '15px',
                    backgroundColor: getBadgeColor(product.category),
                    color: 'white',
                    padding: '4px 12px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: '500'
                  }}>
                    {product.category}
                  </div>
                  {product.isStatic && (
                    <div style={{
                      position: 'absolute',
                      top: '15px',
                      left: '15px',
                      backgroundColor: '#9b59b6',
                      color: 'white',
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: '500'
                    }}>
                      Featured
                    </div>
                  )}
                </div>

                {/* Product Info */}
                <div style={{ padding: '25px' }}>
                  <div style={{ marginBottom: '15px' }}>
                    <h5 style={{ 
                      margin: '0 0 10px 0',
                      fontSize: '18px',
                      color: '#2c3e50',
                      height: '50px',
                      overflow: 'hidden'
                    }}>
                      {product.name}
                    </h5>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <FaStar style={{ color: '#f39c12' }} />
                        <span style={{ fontSize: '14px', color: '#666' }}>
                          {product.rating || 4.0} ({product.reviews || 50} reviews)
                        </span>
                      </div>
                    </div>
                  </div>

                  <div style={{ marginBottom: '20px' }}>
                    <p style={{ 
                      color: '#666', 
                      fontSize: '14px',
                      height: '60px',
                      overflow: 'hidden',
                      marginBottom: '15px'
                    }}>
                      {product.description}
                    </p>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: '13px', color: '#999', marginBottom: '5px' }}>
                          Price
                        </div>
                        <div style={{ fontSize: '22px', color: '#e74c3c', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <FaRupeeSign /> {formatPrice(product.price)}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '13px', color: '#999', marginBottom: '5px' }}>
                          In Stock
                        </div>
                        <div style={{ fontSize: '16px', color: product.stock > 10 ? '#27ae60' : product.stock > 0 ? '#f39c12' : '#e74c3c', fontWeight: 'bold' }}>
                          {product.stock || 10} units
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: 'flex', gap: '15px' }}>
                    <button
                      onClick={() => handleViewDetails(product)}
                      style={{
                        flex: 1,
                        padding: '12px',
                        backgroundColor: 'transparent',
                        color: '#3498db',
                        border: '2px solid #3498db',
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
                      <FaEye /> View Details
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detailed View */}
      {viewMode === 'detail' && selectedProduct && (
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
                {selectedProduct.name}
              </h2>
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px', alignItems: 'center' }}>
                <span style={{
                  display: 'inline-block',
                  backgroundColor: getBadgeColor(selectedProduct.category) + '20',
                  color: getBadgeColor(selectedProduct.category),
                  padding: '4px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: '500'
                }}>
                  {selectedProduct.category}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <FaStar style={{ color: '#f39c12' }} />
                  <span style={{ fontSize: '14px', color: '#666' }}>
                    {selectedProduct.rating || 4.0} ({selectedProduct.reviews || 50} reviews)
                  </span>
                </div>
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
                Back to Products
              </button>
              <button
                onClick={() => handlePurchaseClick(selectedProduct)}
                disabled={wallet.balance < selectedProduct.price || (selectedProduct.stock || 0) <= 0}
                style={{
                  padding: '8px 20px',
                  backgroundColor: wallet.balance < selectedProduct.price || (selectedProduct.stock || 0) <= 0 ? '#95a5a6' : '#2ecc71',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: wallet.balance < selectedProduct.price || (selectedProduct.stock || 0) <= 0 ? 'not-allowed' : 'pointer',
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  opacity: wallet.balance < selectedProduct.price || (selectedProduct.stock || 0) <= 0 ? 0.6 : 1
                }}
              >
                <FaShoppingCart /> Buy Now
              </button>
            </div>
          </div>

          {/* Main Info */}
          <div className="row" style={{ marginBottom: '30px' }}>
            <div className="col-md-6">
              <div style={{
                backgroundColor: '#f8f9fa',
                padding: '20px',
                borderRadius: '10px',
                marginBottom: '20px',
                textAlign: 'center'
              }}>
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  style={{
                    width: '100%',
                    maxHeight: '400px',
                    objectFit: 'contain',
                    borderRadius: '8px'
                  }}
                />
              </div>
            </div>
            
            <div className="col-md-6">
              {/* Product Details */}
              <div style={{
                backgroundColor: '#f8f9fa',
                padding: '25px',
                borderRadius: '10px',
                borderLeft: '4px solid white'
              }}>
                <h5 style={{ marginBottom: '20px', color: '#2c3e50' }}>Product Details</h5>
                
                <div style={{ marginBottom: '15px' }}>
                  <div style={{ fontSize: '13px', color: '#141111' }}>Price</div>
                  <div style={{ fontSize: '32px', color: '#e74c3c', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px', }}>
                    <FaRupeeSign /> {formatPrice(selectedProduct.price)}
                  </div>
                </div>
                
                <div style={{ marginBottom: '15px' }}>
                  <div style={{ fontSize: '13px', color: '#141111' }}>Stock Available</div>
                  <div style={{ fontSize: '18px', color: (selectedProduct.stock || 0) > 10 ? '#27ae60' : (selectedProduct.stock || 0) > 0 ? '#f39c12' : '#e74c3c', fontWeight: 'bold' }}>
                    {selectedProduct.stock || 10} units
                  </div>
                </div>
                
                <div style={{ marginBottom: '15px' }}>
                  <div style={{ fontSize: '13px', color: '#141111' }}>Category</div>
                  <div style={{ fontSize: '16px', color: getBadgeColor(selectedProduct.category), fontWeight: 'bold' }}>
                    {selectedProduct.category}
                  </div>
                </div>

                {/* Features */}
                <div style={{ marginBottom: '20px' }}>
                  <div style={{ fontSize: '13px', color: '#141111', marginBottom: '10px' }}>Key Features</div>
                  <div>
                    {selectedProduct.features?.map((feature, index) => (
                      <div key={index} style={{
                        padding: '8px',
                        backgroundColor: '#e8f4f8',
                        borderRadius: '4px',
                        fontSize: '13px',
                        marginBottom: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}>
                        <FaStar style={{ color: '#f39c12', fontSize: '12px' }} /> {feature}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div style={{ marginBottom: '30px' }}>
            <h5 style={{ color: '#34495e', marginBottom: '15px' }}>Product Description</h5>
            <div style={{
              backgroundColor: '#f8f9fa',
              padding: '20px',
              borderRadius: '8px',
              lineHeight: '1.6'
            }}>
              <p style={{ color: '#666', margin: 0 }}>
                {selectedProduct.detailedDescription || selectedProduct.description}
              </p>
            </div>
          </div>

          {/* Specifications */}
          {selectedProduct.specifications && (
            <div style={{ marginBottom: '30px' }}>
              <h5 style={{ color: '#34495e', marginBottom: '15px' }}>Specifications</h5>
              <div style={{
                backgroundColor: '#f8f9fa',
                padding: '20px',
                borderRadius: '8px'
              }}>
                <div className="row">
                  {Object.entries(selectedProduct.specifications).map(([key, value]) => (
                    <div key={key} className="col-md-6 mb-3">
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#666', fontSize: '14px', textTransform: 'capitalize' }}>
                          {key.replace(/([A-Z])/g, ' $1')}:
                        </span>
                        <span style={{ fontWeight: '500', color: '#2c3e50' }}>
                          {value}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Purchase Modal */}
      {purchaseModal && selectedProduct && (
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
                Purchase {selectedProduct.name}
              </h3>
              <button
                onClick={() => {
                  setPurchaseModal(false);
                  setPurchaseData({
                    quantity: 1,
                    paymentMethod: 'wallet'
                  });
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  color: '#95a5a6',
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
                <div style={{ fontSize: '14px', color: '#999' }}>Product Price</div>
                <div style={{ fontSize: '32px', color: '#e74c3c', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
                  <FaRupeeSign /> {formatPrice(selectedProduct.price)}
                </div>
              </div>
              
              <div className="row">
                <div className="col-md-6">
                  <p style={{ margin: 0, fontSize: '14px' }}><strong>Category:</strong> {selectedProduct.category}</p>
                </div>
                <div className="col-md-6">
                  <p style={{ margin: 0, fontSize: '14px' }}><strong>Stock:</strong> {selectedProduct.stock || 10} units</p>
                </div>
              </div>
            </div>

            <form onSubmit={handlePurchaseSubmit}>
              <div className="mb-3">
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#333' }}>
                  Quantity *
                </label>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => setPurchaseData(prev => ({ 
                      ...prev, 
                      quantity: Math.max(1, prev.quantity - 1) 
                    }))}
                    style={{
                      padding: '10px 15px',
                      backgroundColor: '#ecf0f1',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '18px',
                      color: '#2c3e50'
                    }}
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={purchaseData.quantity}
                    onChange={(e) => setPurchaseData({...purchaseData, quantity: parseInt(e.target.value) || 1})}
                    min="1"
                    max={selectedProduct.stock || 10}
                    style={{
                      flex: 1,
                      padding: '12px',
                      border: '1px solid #ddd',
                      borderRadius: '6px',
                      fontSize: '16px',
                      textAlign: 'center',
                      backgroundColor: 'white',
                      color: '#333'
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setPurchaseData(prev => ({ 
                      ...prev, 
                      quantity: Math.min(selectedProduct.stock || 10, prev.quantity + 1) 
                    }))}
                    style={{
                      padding: '10px 15px',
                      backgroundColor: '#ecf0f1',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '18px',
                      color: '#2c3e50'
                    }}
                  >
                    +
                  </button>
                </div>
                <div style={{ fontSize: '12px', color: '#95a5a6', marginTop: '5px' }}>
                  Maximum: {selectedProduct.stock || 10} units
                </div>
              </div>

              {/* Payment Summary */}
              <div style={{
                backgroundColor: '#e8f4f8',
                padding: '15px',
                borderRadius: '8px',
                marginBottom: '25px'
              }}>
                <h6 style={{ marginBottom: '15px', color: '#4a6fa5' }}>Payment Summary</h6>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ color: '#666' }}>Unit Price</span>
                  <span style={{ fontWeight: 'bold' }}>₹{formatPrice(selectedProduct.price)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ color: '#666' }}>Quantity</span>
                  <span style={{ fontWeight: 'bold' }}>{purchaseData.quantity}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ color: '#666' }}>Shipping</span>
                  <span style={{ fontWeight: 'bold', color: '#27ae60' }}>FREE</span>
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
                  <span>₹{formatPrice(calculateTotalCost())}</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '15px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setPurchaseModal(false);
                    setPurchaseData({
                      quantity: 1,
                      paymentMethod: 'wallet'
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
                  disabled={calculateTotalCost() > wallet.balance || purchaseData.quantity > (selectedProduct.stock || 0)}
                  style={{
                    flex: 1,
                    padding: '12px',
                    backgroundColor: calculateTotalCost() > wallet.balance || purchaseData.quantity > (selectedProduct.stock || 0) ? '#95a5a6' : '#2ecc71',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: calculateTotalCost() > wallet.balance || purchaseData.quantity > (selectedProduct.stock || 0) ? 'not-allowed' : 'pointer',
                    fontWeight: '600',
                    opacity: calculateTotalCost() > wallet.balance || purchaseData.quantity > (selectedProduct.stock || 0) ? 0.6 : 1
                  }}
                >
                  {calculateTotalCost() > wallet.balance ? 'Low Balance' : purchaseData.quantity > (selectedProduct.stock || 0) ? 'Out of Stock' : 'Pay from Wallet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Recent Purchases */}
      {userPurchases.length > 0 && (
        <div style={{
          backgroundColor: 'white',
          padding: '30px',
          borderRadius: '12px',
          marginTop: '40px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ marginBottom: '25px', color: '#2c3e50', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FaShoppingCart /> Recent Purchases
          </h3>
          <div style={{
            backgroundColor: '#f8f9fa',
            padding: '20px',
            borderRadius: '8px',
            maxHeight: '300px',
            overflowY: 'auto'
          }}>
            {userPurchases.slice(0, 5).map(purchase => (
              <div key={purchase.id} style={{
                padding: '15px',
                borderBottom: '1px solid #eee',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                transition: 'background-color 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fff'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                <div>
                  <div style={{ fontWeight: '500', color: '#2c3e50' }}>{purchase.productName}</div>
                  <div style={{ fontSize: '12px', color: '#95a5a6', marginTop: '2px' }}>
                    {new Date(purchase.date).toLocaleDateString()} • Qty: {purchase.quantity}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ color: '#e74c3c', fontWeight: 'bold' }}>
                    ₹{formatPrice(purchase.totalCost)}
                  </div>
                  <div style={{ fontSize: '12px', color: '#27ae60' }}>
                    Delivery: {purchase.estimatedDelivery}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Shopping Benefits */}
      <div style={{
        backgroundColor: 'white',
        padding: '30px',
        borderRadius: '12px',
        marginTop: '40px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ marginBottom: '25px', color: '#2c3e50' }}>Shopping Benefits</h3>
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
              }}>
                <FaTruck />
              </div>
              <h5 style={{ marginBottom: '10px' }}>Free Shipping</h5>
              <p style={{ color: '#666', fontSize: '14px' }}>
                On all orders above ₹999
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
                color: '#2ecc71'
              }}>
                <FaShieldAlt />
              </div>
              <h5 style={{ marginBottom: '10px' }}>Secure Payment</h5>
              <p style={{ color: '#666', fontSize: '14px' }}>
                100% secure wallet payment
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
              }}>
                <FaCreditCard />
              </div>
              <h5 style={{ marginBottom: '10px' }}>Easy Returns</h5>
              <p style={{ color: '#666', fontSize: '14px' }}>
                10-day return policy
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
                color: '#9b59b6'
              }}>
                <FaWallet />
              </div>
              <h5 style={{ marginBottom: '10px' }}>Wallet Shopping</h5>
              <p style={{ color: '#666', fontSize: '14px' }}>
                Shop using your wallet balance
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Products;