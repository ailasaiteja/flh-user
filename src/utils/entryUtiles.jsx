// src/utils/entryUtils.js

// Helper function to generate unique ID
const generateId = () => {
  return Date.now() + Math.random().toString(36).substr(2, 9);
};

// Function to add new entry to localStorage
export const addNewEntry = (entry) => {
  try {
    // Get existing entries from localStorage
    const existingEntries = JSON.parse(localStorage.getItem('userEntries') || '[]');
    
    // Create new entry with all necessary fields
    const newEntry = {
      id: generateId(), // Unique ID
      date: new Date().toISOString().split('T')[0], // YYYY-MM-DD format
      timestamp: new Date().toISOString(), // Full timestamp
      amount: entry.amount || 0,
      status: entry.status || 'Pending',
      category: entry.category || 'general',
      type: entry.type || 'Entry',
      title: entry.title || 'Untitled Entry',
      description: entry.description || '',
      reference: entry.reference || getEntryReference(entry.category || 'general'),
      quantity: entry.quantity || 1,
      ...entry // Spread any additional properties
    };
    
    // Add to beginning of array (most recent first)
    const updatedEntries = [newEntry, ...existingEntries];
    
    // Save to localStorage
    localStorage.setItem('userEntries', JSON.stringify(updatedEntries));
    
    // Dispatch event to notify MyEntries component
    window.dispatchEvent(new CustomEvent('new-entry', {
      detail: {
        type: 'NEW_ENTRY',
        entry: newEntry
      }
    }));
    
    console.log('✅ New entry added:', newEntry);
    return newEntry;
  } catch (error) {
    console.error('❌ Error adding entry:', error);
    return null;
  }
};

// Function to generate reference ID based on category
export const getEntryReference = (category) => {
  const prefixMap = {
    'electronics': 'ELD',
    'lucky-draw': 'LD',
    'ecb': 'ECB',
    'scheme': 'SCH',
    'products': 'PRD',
    'general': 'ENT'
  };
  
  const prefix = prefixMap[category] || 'ENT';
  const randomNum = Date.now().toString().slice(-6); // Last 6 digits of timestamp
  
  return `${prefix}-${randomNum}`;
};

// Function to get all entries
export const getAllEntries = () => {
  try {
    return JSON.parse(localStorage.getItem('userEntries') || '[]');
  } catch (error) {
    console.error('❌ Error getting entries:', error);
    return [];
  }
};

// Function to get entries by category
export const getEntriesByCategory = (category) => {
  try {
    const entries = getAllEntries();
    if (category === 'all') return entries;
    return entries.filter(entry => entry.category === category);
  } catch (error) {
    console.error('❌ Error getting entries by category:', error);
    return [];
  }
};

// Function to get entries count
export const getEntriesCount = () => {
  const entries = getAllEntries();
  return entries.length;
};

// Function to get total amount
export const getTotalAmount = () => {
  const entries = getAllEntries();
  return entries.reduce((sum, entry) => sum + (entry.amount || 0), 0);
};

// Function to get entries by date range
export const getEntriesByDateRange = (startDate, endDate) => {
  try {
    const entries = getAllEntries();
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    return entries.filter(entry => {
      const entryDate = new Date(entry.date);
      return entryDate >= start && entryDate <= end;
    });
  } catch (error) {
    console.error('❌ Error getting entries by date range:', error);
    return [];
  }
};

// Function to delete entry by ID
export const deleteEntry = (id) => {
  try {
    const entries = getAllEntries();
    const filteredEntries = entries.filter(entry => entry.id !== id);
    localStorage.setItem('userEntries', JSON.stringify(filteredEntries));
    
    // Dispatch event
    window.dispatchEvent(new CustomEvent('new-entry', {
      detail: { type: 'DELETE_ENTRY', id }
    }));
    
    console.log('✅ Entry deleted:', id);
    return true;
  } catch (error) {
    console.error('❌ Error deleting entry:', error);
    return false;
  }
};

// Function to update entry status
export const updateEntryStatus = (id, status) => {
  try {
    const entries = getAllEntries();
    const updatedEntries = entries.map(entry => {
      if (entry.id === id) {
        return { ...entry, status };
      }
      return entry;
    });
    
    localStorage.setItem('userEntries', JSON.stringify(updatedEntries));
    
    // Dispatch event
    window.dispatchEvent(new CustomEvent('new-entry', {
      detail: { type: 'UPDATE_ENTRY', id, status }
    }));
    
    console.log('✅ Entry status updated:', id, status);
    return true;
  } catch (error) {
    console.error('❌ Error updating entry status:', error);
    return false;
  }
};

// Function to clear all entries
export const clearAllEntries = () => {
  try {
    localStorage.removeItem('userEntries');
    
    // Dispatch event
    window.dispatchEvent(new CustomEvent('new-entry', {
      detail: { type: 'CLEAR_ENTRIES' }
    }));
    
    console.log('🗑️ All entries cleared');
    return true;
  } catch (error) {
    console.error('❌ Error clearing entries:', error);
    return false;
  }
};

// Function to export entries as JSON
export const exportEntries = () => {
  try {
    const entries = getAllEntries();
    const dataStr = JSON.stringify(entries, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `my-entries-${new Date().toISOString().split('T')[0]}.json`;
    
    return { dataUri, filename: exportFileDefaultName };
  } catch (error) {
    console.error('❌ Error exporting entries:', error);
    return null;
  }
};

// Function to import entries from JSON
export const importEntries = (jsonData) => {
  try {
    const importedEntries = JSON.parse(jsonData);
    const existingEntries = getAllEntries();
    const mergedEntries = [...importedEntries, ...existingEntries];
    
    // Remove duplicates based on ID
    const uniqueEntries = mergedEntries.filter(
      (entry, index, self) => 
        index === self.findIndex((e) => e.id === entry.id)
    );
    
    localStorage.setItem('userEntries', JSON.stringify(uniqueEntries));
    
    // Dispatch event
    window.dispatchEvent(new CustomEvent('new-entry', {
      detail: { type: 'IMPORT_ENTRIES', count: uniqueEntries.length }
    }));
    
    console.log('✅ Entries imported:', uniqueEntries.length);
    return uniqueEntries.length;
  } catch (error) {
    console.error('❌ Error importing entries:', error);
    return 0;
  }
};

// Pre-populate with sample data for testing (optional)
export const populateSampleData = () => {
  const sampleEntries = [
    {
      id: generateId(),
      date: new Date().toISOString().split('T')[0],
      timestamp: new Date().toISOString(),
      title: 'iPhone 14 Pro Purchase',
      description: 'Latest iPhone purchase',
      category: 'products',
      type: 'Product Purchase',
      amount: 129999,
      status: 'Delivered',
      reference: getEntryReference('products'),
      quantity: 1
    },
    {
      id: generateId(),
      date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      title: 'Diwali Lucky Draw',
      description: 'Festival lucky draw participation',
      category: 'lucky-draw',
      type: 'Lucky Draw',
      amount: 500,
      status: 'Participated',
      reference: getEntryReference('lucky-draw'),
      quantity: 5
    },
    {
      id: generateId(),
      date: new Date(Date.now() - 172800000).toISOString().split('T')[0],
      timestamp: new Date(Date.now() - 172800000).toISOString(),
      title: 'Amazon Shopping Cashback',
      description: '10% cashback on electronics',
      category: 'ecb',
      type: 'Cashback',
      amount: 1500,
      status: 'Approved',
      reference: getEntryReference('ecb')
    },
    {
      id: generateId(),
      date: new Date(Date.now() - 259200000).toISOString().split('T')[0],
      timestamp: new Date(Date.now() - 259200000).toISOString(),
      title: 'PM Housing Scheme',
      description: 'Government housing scheme application',
      category: 'scheme',
      type: 'Scheme Application',
      amount: 0,
      status: 'Under Review',
      reference: getEntryReference('scheme')
    }
  ];
  
  localStorage.setItem('userEntries', JSON.stringify(sampleEntries));
  return sampleEntries;
};

// Create a named object for default export
const entryUtils = {
  addNewEntry,
  getEntryReference,
  getAllEntries,
  getEntriesByCategory,
  getEntriesCount,
  getTotalAmount,
  getEntriesByDateRange,
  deleteEntry,
  updateEntryStatus,
  clearAllEntries,
  exportEntries,
  importEntries,
  populateSampleData
};

export default entryUtils;  // Now this is a named export