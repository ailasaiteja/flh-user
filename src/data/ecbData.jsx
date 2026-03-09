// src/data/ecbData.js

export const ecbData = [
  {
    id: 1,
    name: "Gold Shopping Cashback",
    description: "Earn cashback on premium shopping categories",
    detailedDescription: "Get upto 15% cashback on purchases from premium brands in fashion, electronics, and lifestyle categories. Cashback is credited within 24 hours of purchase.",
    category: "Shopping",
    minPurchase: "₹5,000",
    maxCashback: "₹10,000",
    validity: "30 days",
    status: "Active",
    features: [
      "Instant Approval",
      "Multiple Redemptions",
      "No Upper Limit",
      "Partner Stores"
    ],
    benefits: [
      "Extra 5% on first purchase",
      "Free shipping",
      "Early access to sales",
      "Premium customer support"
    ],
    terms: [
      "Minimum purchase ₹5,000",
      "Cashback credited within 24 hours",
      "One redemption per user",
      "Valid for 30 days from purchase"
    ],
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=300&fit=crop",
    price: "₹499 (Processing Fee)",
    tags: ["Premium", "Shopping", "High Cashback"]
  },
  {
    id: 2,
    name: "Travel & Hotel Booking",
    description: "Cashback on travel and accommodation",
    detailedDescription: "Exclusive cashback on flight tickets, hotel bookings, and vacation packages. Perfect for frequent travelers and holiday planners.",
    category: "Travel",
    minPurchase: "₹10,000",
    maxCashback: "₹15,000",
    validity: "60 days",
    status: "Active",
    features: [
      "Domestic & International",
      "Hotel + Flight Combo",
      "Last Minute Deals",
      "Flexible Dates"
    ],
    benefits: [
      "Double cashback on weekends",
      "Free cancellation",
      "Loyalty points",
      "Travel insurance"
    ],
    terms: [
      "Minimum 2-night stay for hotels",
      "Cashback on base fare only",
      "7-day processing time",
      "Non-refundable bookings excluded"
    ],
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=400&h=300&fit=crop",
    price: "₹299 (Registration)",
    tags: ["Travel", "Hotels", "Flights"]
  },
  {
    id: 3,
    name: "Food & Dining Cashback",
    description: "Daily dining and food delivery offers",
    detailedDescription: "Get cashback on your daily food orders from restaurants, cafes, and food delivery platforms. Special weekend bonuses available.",
    category: "Food",
    minPurchase: "₹300",
    maxCashback: "₹500",
    validity: "7 days",
    status: "Active",
    features: [
      "Daily Offers",
      "Weekend Specials",
      "New Restaurant Launches",
      "Premium Dining"
    ],
    benefits: [
      "First order 50% cashback",
      "Free dessert",
      "Priority delivery",
      "Birthday treats"
    ],
    terms: [
      "Valid on orders above ₹300",
      "One-time use per restaurant",
      "Cashback capped at ₹500",
      "Not valid on combos"
    ],
    image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400&h=300&fit=crop",
    price: "₹99 (Activation)",
    tags: ["Food", "Dining", "Daily Use"]
  },
  {
    id: 4,
    name: "Fuel & Automotive",
    description: "Cashback on fuel and vehicle services",
    detailedDescription: "Save on fuel purchases, car services, and automotive accessories. Partnered with major fuel stations and service centers.",
    category: "Automotive",
    minPurchase: "₹1,000",
    maxCashback: "₹2,000",
    validity: "15 days",
    status: "Active",
    features: [
      "All Fuel Types",
      "Car Services",
      "Accessories",
      "Insurance"
    ],
    benefits: [
      "Extra 2% on premium fuel",
      "Free car wash",
      "Service discounts",
      "Emergency assistance"
    ],
    terms: [
      "Valid at partner fuel stations",
      "Minimum fuel purchase 10 liters",
      "Monthly cap ₹2,000",
      "Service center terms apply"
    ],
    image: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=400&h=300&fit=crop",
    price: "₹199 (Membership)",
    tags: ["Fuel", "Car", "Services"]
  }
];

// Static ECB schemes (cannot be modified)
export const staticECBSchemes = [
  {
    id: 1001,
    name: "Referral Bonus Program",
    category: "Referral",
    description: "Earn by referring friends",
    isStatic: true,
    status: "Permanent"
  },
  {
    id: 1002,
    name: "Birthday Month Special",
    category: "Special",
    description: "Extra benefits in your birthday month",
    isStatic: true,
    status: "Permanent"
  }
];

// Function to get ECB scheme by ID
export const getECBById = (id) => {
  return [...ecbData, ...staticECBSchemes].find(scheme => scheme.id === id);
};

// Function to add new ECB scheme (admin only)
export const addNewECB = (scheme) => {
  const newId = Math.max(...ecbData.map(s => s.id)) + 1;
  const newScheme = { ...scheme, id: newId };
  ecbData.push(newScheme);
  return newScheme;
};

// Function to calculate cashback
export const calculateCashback = (purchaseAmount, cashbackRate) => {
  const rate = parseFloat(cashbackRate) / 100;
  return purchaseAmount * rate;
};

// User's cashback wallet data
export const userWallet = {
  balance: 2500,
  pending: 1200,
  totalEarned: 12500,
  transactions: []
};

// Add cashback transaction
export const addCashbackTransaction = (schemeId, amount, purchaseAmount) => {
  const transaction = {
    id: Date.now(),
    schemeId,
    amount,
    purchaseAmount,
    date: new Date().toISOString(),
    status: 'pending'
  };
  userWallet.transactions.push(transaction);
  return transaction;
};