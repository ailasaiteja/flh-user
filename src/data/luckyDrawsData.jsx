// src/data/luckyDrawsData.js

export const luckyDrawsData = [
  {
    id: 1,
    name: "Weekly Mega Draw",
    description: "Win exciting prizes every week",
    detailedDescription: "Participate in our weekly lucky draw for a chance to win cash prizes, electronics, and gift vouchers. One winner selected every Sunday at 8 PM.",
    category: "Weekly",
    prize: "₹50,000 Cash + iPhone 15",
    entryFee: "₹99",
    drawDate: "2024-01-28",
    drawTime: "20:00",
    status: "Active",
    features: [
      "Weekly Winner",
      "Instant Results",
      "Multiple Prizes",
      "Live Streaming"
    ],
    prizes: [
      "1st Prize: ₹50,000 + iPhone 15",
      "2nd Prize: ₹25,000 + iPad",
      "3rd Prize: ₹10,000 + Smart Watch",
      "10 Consolation Prizes: ₹1,000 each"
    ],
    image: "https://images.unsplash.com/photo-1531928351158-2f736078e0a1?w=400&h=300&fit=crop",
    tags: ["Weekly", "Cash Prize", "Electronics"]
  },
  {
    id: 2,
    name: "Monthly Super Draw",
    description: "Bigger prizes every month",
    detailedDescription: "Our monthly super draw offers larger prizes including cars, international trips, and luxury items. Draw happens on the last day of each month.",
    category: "Monthly",
    prize: "Maruti Suzuki Swift",
    entryFee: "₹499",
    drawDate: "2024-01-31",
    drawTime: "21:00",
    status: "Active",
    features: [
      "Luxury Prizes",
      "International Trips",
      "Car Giveaway",
      "VIP Treatment"
    ],
    prizes: [
      "Grand Prize: Maruti Suzuki Swift",
      "2nd Prize: Thailand Trip (2 persons)",
      "3rd Prize: ₹1,00,000 Cash",
      "50 Consolation Prizes: ₹5,000 each"
    ],
    image: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=400&h=300&fit=crop",
    tags: ["Monthly", "Car", "International Trip"]
  }
];

// Static lucky draws (cannot be modified)
export const staticLuckyDraws = [
  {
    id: 1001,
    name: "New Year Grand Draw",
    category: "Annual",
    prize: "₹25,00,000",
    description: "Annual new year celebration draw",
    entryFee: "₹999",
    drawDate: "2024-12-31",
    isStatic: true,
    status: "Upcoming"
  },
];

// Function to get draw by ID
export const getDrawById = (id) => {
  return [...luckyDrawsData, ...staticLuckyDraws].find(draw => draw.id === id);
};

// Function to add new draw (admin only)
export const addNewDraw = (draw) => {
  const newId = Math.max(...luckyDrawsData.map(d => d.id)) + 1;
  const newDraw = { ...draw, id: newId };
  luckyDrawsData.push(newDraw);
  return newDraw;
};

// User participation data
export const userParticipation = {
  totalEntries: 15,
  wins: 2,
  totalWinnings: 75000,
  activeEntries: 5,
  history: []
};

// Add user participation
export const addUserParticipation = (drawId, entries) => {
  const participation = {
    id: Date.now(),
    drawId,
    entries,
    date: new Date().toISOString(),
    status: 'confirmed'
  };
  userParticipation.history.push(participation);
  userParticipation.totalEntries += entries;
  userParticipation.activeEntries += entries;
  return participation;
};

// Calculate winning probability
export const calculateWinProbability = (draw) => {
  if (!draw.participants || !draw.maxParticipants) return 0;
  const entries = userParticipation.activeEntries || 1;
  const totalParticipants = draw.participants || 1;
  const userEntries = entries;
  return (userEntries / totalParticipants) * 100;
};