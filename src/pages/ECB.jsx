import React, { useState, useEffect, useRef } from 'react';
import { 
  Container, Row, Col, Card, Button, Badge, Form, 
  Modal, Alert, InputGroup, Dropdown, Table 
} from 'react-bootstrap';
import { 
  FaShoppingCart, FaEye, FaTimes, FaWallet, FaGift, FaStore, 
  FaPercentage, FaStar, FaRupeeSign, FaFilter, FaSort, FaFileExport,
  FaSearch, FaUpload, FaReceipt, FaMoneyBillWave, FaFileInvoice
} from 'react-icons/fa';
import { ecbData, staticECBSchemes, calculateCashback } from '../data/ecbData';
import { makePaymentFromWallet, addPendingCashback, userWallet } from '../data/walletData';
import { addNewEntry, getEntryReference } from '../utils/entryUtiles';  
import { GrTextAlignLeft } from 'react-icons/gr';

const ECB = () => {
  const [schemes] = useState([...ecbData, ...staticECBSchemes]);
  const [selectedScheme, setSelectedScheme] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const [purchaseModal, setPurchaseModal] = useState(false);
  const [wallet, setWallet] = useState(userWallet);
  const [activeCategory, setActiveCategory] = useState('all');
  const [purchaseData, setPurchaseData] = useState({
    billAmount: '',
    uploadedFile: null,
    fileName: ''
  });
  const [userTransactions, setUserTransactions] = useState([]);
  const [sortBy, setSortBy] = useState('cashback');
  const [searchTerm, setSearchTerm] = useState('');

  const categories = ['all', 'shopping', 'travel', 'food', 'automotive', 'referral', 'special'];
  const fileInputRef = useRef(null);

  // Load user transactions from localStorage
  useEffect(() => {
    const savedTransactions = localStorage.getItem('ecbTransactions');
    if (savedTransactions) {
      setUserTransactions(JSON.parse(savedTransactions));
    }
  }, []);

  // Save transactions to localStorage
  useEffect(() => {
    if (userTransactions.length > 0) {
      localStorage.setItem('ecbTransactions', JSON.stringify(userTransactions));
    }
  }, [userTransactions]);

  // Fix useEffect warning
  useEffect(() => {
    const updateWallet = () => {
      setWallet({ ...userWallet });
    };
    updateWallet();
  }, []); // Empty dependency array

  const filteredSchemes = activeCategory === 'all' 
    ? schemes 
    : schemes.filter(scheme => scheme.category.toLowerCase() === activeCategory);

  const searchedAndFilteredSchemes = searchTerm.trim() === '' 
    ? filteredSchemes 
    : filteredSchemes.filter(scheme => 
        scheme.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        scheme.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        scheme.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (scheme.partnerStores && scheme.partnerStores.some(store => 
          store.toLowerCase().includes(searchTerm.toLowerCase())
        ))
      );

  const sortedSchemes = [...searchedAndFilteredSchemes].sort((a, b) => {
    switch(sortBy) {
      case 'cashback':
        return parseFloat(b.cashbackRate) - parseFloat(a.cashbackRate);
      case 'price':
        return parseFloat(a.price?.replace(/[^0-9]/g, '') || 0) - 
               parseFloat(b.price?.replace(/[^0-9]/g, '') || 0);
      case 'popularity':
        return (b.popularity || 0) - (a.popularity || 0);
      default:
        return 0;
    }
  });

  const handleViewDetails = (scheme) => {
    setSelectedScheme(scheme);
    setViewMode('detail');
  };

  const handlePurchaseClick = (scheme) => {
    setSelectedScheme(scheme);
    setPurchaseModal(true);
    // Reset purchase data when opening modal
    setPurchaseData({
      billAmount: '',
      uploadedFile: null,
      fileName: ''
    });
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPurchaseData({
        ...purchaseData,
        uploadedFile: file,
        fileName: file.name
      });
    }
  };

  const handleRemoveFile = () => {
    setPurchaseData({
      ...purchaseData,
      uploadedFile: null,
      fileName: ''
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handlePurchaseSubmit = (e) => {
    e.preventDefault();
    
    const billAmount = parseFloat(purchaseData.billAmount);
    if (!billAmount || billAmount <= 0) {
      alert('Please enter a valid bill amount');
      return;
    }

    // Check minimum purchase amount
    const minPurchase = parseFloat(selectedScheme.minPurchase?.replace(/[^0-9]/g, '') || 2000);
    if (billAmount < minPurchase) {
      alert(`Bill amount must be at least ₹${minPurchase}`);
      return;
    }

    // Check if file is uploaded
    if (!purchaseData.uploadedFile) {
      alert('Please upload a bill proof');
      return;
    }

    const cashbackAmount = parseFloat(selectedScheme.maxCashback?.replace(/[^0-9]/g, '') || 50);
    const ticketPrice = parseFloat(selectedScheme.price?.replace(/[^0-9]/g, '') || 50);
    const totalAmount = ticketPrice; // User pays only the ticket price

    try {
      // Make payment from centralized wallet
      makePaymentFromWallet(
        totalAmount,
        `ECB Purchase: ${selectedScheme.name}`,
        'ecb'
      );

      // Add pending cashback to wallet
      addPendingCashback(cashbackAmount, `ECB Cashback: ${selectedScheme.name}`);

      // ADD ENTRY TO MYENTRIES
      addNewEntry({
        title: selectedScheme.name,
        description: `ECB Cashback Scheme - ${selectedScheme.cashbackRate} cashback`,
        category: 'ecb',
        type: 'Cashback Scheme Purchase',
        amount: totalAmount,
        status: 'Processing',
        quantity: 1,
        cashbackAmount: cashbackAmount,
        cashbackRate: selectedScheme.cashbackRate,
        billAmount: billAmount,
        reference: getEntryReference('ecb')
      });

      const transaction = {
        id: `ECB${Date.now()}`,
        schemeId: selectedScheme.id,
        schemeName: selectedScheme.name,
        billAmount: billAmount,
        cashbackRate: selectedScheme.cashbackRate,
        cashbackAmount: cashbackAmount,
        date: new Date().toISOString(),
        fileName: purchaseData.fileName,
        status: 'Processing',
        totalPaid: totalAmount,
        agentCommission: totalAmount * 0.05 // 5% commission
      };

      // Add to user transactions
      const newTransactions = [transaction, ...userTransactions];
      setUserTransactions(newTransactions);

      // Update local wallet state
      setWallet({ ...userWallet });

      // Reset form
      setPurchaseModal(false);
      setPurchaseData({
        billAmount: '',
        uploadedFile: null,
        fileName: ''
      });

      // Show success message
      alert(`✅ Purchase successful!\n\n• Ticket Price: ₹${totalAmount}\n• Cashback Earned: ₹${cashbackAmount}\n• Bill Amount: ₹${billAmount}\n• Cashback will be credited within 24 hours\n• Entry has been added to My Entries`);

    } catch (error) {
      alert('❌ Payment failed: ' + error.message);
    }
  };

  const withdrawCashback = () => {
    if (userWallet.balance <= 0) {
      alert('No cashback available for withdrawal.');
      return;
    }

    try {
      makePaymentFromWallet(
        userWallet.balance,
        'Cashback Withdrawal',
        'withdrawal'
      );
      
      setWallet({ ...userWallet });
      alert(`✅ Withdrawal request successful!\n\n• Amount: ₹${userWallet.balance}\n• Will be transferred to your bank account within 3-5 business days.`);
    } catch (error) {
      alert('❌ Withdrawal failed: ' + error.message);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  const navigateToMyEntries = () => {
    window.location.href = '/my-entries';
  };

  // Calculate values for the modal
  const calculateTotal = () => {
    const billAmount = parseFloat(purchaseData.billAmount) || 0;
    const cashbackAmount = selectedScheme ? parseFloat(selectedScheme.maxCashback?.replace(/[^0-9]/g, '') || 50) : 0;
    return {
      billAmount: billAmount,
      cashbackAmount: cashbackAmount,
      walletAfter: userWallet.balance - (selectedScheme ? parseFloat(selectedScheme.price?.replace(/[^0-9]/g, '') || 50) : 0),
      agentCommission: (selectedScheme ? parseFloat(selectedScheme.price?.replace(/[^0-9]/g, '') || 50) : 0) * 0.05
    };
  };

  const calculatedValues = calculateTotal();

  return (
    <Container fluid className="py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <Card className="border-0 shadow bg-primary text-white">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h1 className="mb-2">
                    <FaGift className="me-3" />
                    ECB - Earn Cash Back
                  </h1>
                  <p className="mb-0 opacity-75">
                    Shop smart, earn cashback on every purchase! All purchases appear in My Entries.
                  </p>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>


      {/* Controls */}
      <Card className="mb-4 border-0 shadow">
        <Card.Body>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="mb-0">
              Available Cashback Schemes ({searchedAndFilteredSchemes.length})
            </h4>
            
            {/* Search Bar */}
            <div style={{ width: '300px' }}>
              <InputGroup>
                <InputGroup.Text>
                  <FaSearch />
                </InputGroup.Text>
                <Form.Control
                  type="text"
                  placeholder="Search schemes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <Button
                    variant="outline-secondary"
                    onClick={() => setSearchTerm('')}
                  >
                    <FaTimes />
                  </Button>
                )}
              </InputGroup>
            </div>
          </div>

          <h6 className="d-flex mb-2 ">Filter by Category</h6>
          <div className="d-flex flex-wrap gap-2">
            {categories.map(category => (
              <Button
                key={category}
                variant={activeCategory === category ? "primary" : "outline-primary"}
                onClick={() => setActiveCategory(category)}
                className="text-capitalize"
              >
                {category}
              </Button>
            ))}
          </div>
          
          {/* Search Results Info */}
          {searchTerm && (
            <Alert variant="info" className="mt-3 py-2">
              <div className="d-flex justify-content-between align-items-center">
                <span>
                  Showing {searchedAndFilteredSchemes.length} results for: <strong>"{searchTerm}"</strong>
                </span>
                <Button
                  variant="outline-info"
                  size="sm"
                  onClick={() => setSearchTerm('')}
                >
                  Clear Search
                </Button>
              </div>
            </Alert>
          )}
        </Card.Body>
      </Card>

      {/* ECB Schemes Grid */}
      {viewMode === 'grid' && (
        <>
          {sortedSchemes.length === 0 ? (
            <Card className="border-0 shadow">
              <Card.Body className="text-center py-5">
                <FaSearch className="display-1 text-muted mb-3" />
                <h4>No schemes found</h4>
                <p className="text-muted">
                  {searchTerm 
                    ? `No schemes match your search for "${searchTerm}". Try a different search term.`
                    : `No schemes available in the "${activeCategory}" category.`
                  }
                </p>
              </Card.Body>
            </Card>
          ) : (
            <Row>
              {sortedSchemes.map(scheme => (
                <Col key={scheme.id} md={6} className="mb-4">
                  <Card className="h-100 border-0 shadow-sm">
                    <Card.Body>
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <div>
                          <Card.Title className="mb-2">{scheme.name}</Card.Title>
                          <div className="d-flex gap-2">
                            <Badge bg="primary">{scheme.category}</Badge>
                            {scheme.isStatic && (
                              <Badge bg="secondary">Static</Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      <Card.Text className="text-muted mb-3">
                        {scheme.description}
                      </Card.Text>

                      <Row className="mb-3">
                        <Col>
                          <div className="text-muted small">Min Purchase</div>
                          <div className="fw-bold">{scheme.minPurchase}</div>
                        </Col>
                        <Col>
                          <div className="text-muted small">Max Cashback</div>
                          <div className="fw-bold">{scheme.maxCashback}</div>
                        </Col>
                        <Col>
                          <div className="text-muted small">Validity</div>
                          <div className="fw-bold">{scheme.validity}</div>
                        </Col>
                      </Row>

                      {/* Partner Stores */}
                      {scheme.partnerStores && scheme.partnerStores.length > 0 && (
                        <div className="mb-3">
                          <div className="text-muted small mb-2">
                            <FaStore className="me-1" />
                            Partner Stores
                          </div>
                          <div className="d-flex flex-wrap gap-1">
                            {scheme.partnerStores.slice(0, 3).map((store, index) => (
                              <Badge key={index} bg="light" text="dark" className="me-1 mb-1">
                                {store}
                              </Badge>
                            ))}
                            {scheme.partnerStores.length > 3 && (
                              <Badge bg="light" text="dark">
                                +{scheme.partnerStores.length - 3} more
                              </Badge>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="d-flex gap-2 mt-3">
                        <Button
                          variant="outline-primary"
                          onClick={() => handleViewDetails(scheme)}
                          className="flex-grow-1"
                        >
                          <FaEye className="me-2" />
                          View Details
                        </Button>
                      </div>

                      {scheme.price && (
                        <div className="text-center mt-3 pt-3 border-top">
                          <div className="fw-bold text-danger">{scheme.price}</div>
                        </div>
                      )}

                      {/* MyEntries Info */}
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </>
      )}

      {/* Detailed View */}
      {viewMode === 'detail' && selectedScheme && (
        <Card className="mb-4 border-0 shadow">
          <Card.Body>
            <div className="d-flex justify-content-between align-items-start mb-4">
              <div>
                <h2 className="mb-2">{selectedScheme.name}</h2>
                <div className="d-flex gap-2">
                  <Badge bg="primary">{selectedScheme.category}</Badge>
                  {selectedScheme.isStatic && (
                    <Badge bg="secondary">Static</Badge>
                  )}
                </div>
              </div>
              <div className="d-flex gap-2">
                <Button
                  variant="secondary"
                  onClick={() => setViewMode('grid')}
                >
                  Back to List
                </Button>
                <Button
                  variant="success"
                  onClick={() => handlePurchaseClick(selectedScheme)}
                >
                  <FaShoppingCart className="me-2" />
                  Buy Ecb
                </Button>
              </div>
            </div>

            <Row>
              <Col md={8}>
                <Card className="mb-3">
                  <Card.Body>
                    <h5 className="mb-3">Description</h5>
                    <p className="mb-0">
                      {selectedScheme.detailedDescription || selectedScheme.description}
                    </p>
                  </Card.Body>
                </Card>

                <Row>
                  <Col md={6}>
                    <Card className="mb-3">
                      <Card.Body>
                        <h5 className="mb-3">
                          <FaStar className="me-2 text-warning" />
                          Key Features
                        </h5>
                        {selectedScheme.features?.map((feature, index) => (
                          <div key={index} className="d-flex align-items-center mb-2">
                            <FaStar className="text-warning me-2" size={12} />
                            <span>{feature}</span>
                          </div>
                        ))}
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={6}>
                    <Card className="mb-3">
                      <Card.Body>
                        <h5 className="mb-3">
                          <FaGift className="me-2 text-danger" />
                          Benefits
                        </h5>
                        {selectedScheme.benefits?.map((benefit, index) => (
                          <div key={index} className="d-flex align-items-center mb-2">
                            <FaGift className="text-danger me-2" size={12} />
                            <span>{benefit}</span>
                          </div>
                        ))}
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
              </Col>

              <Col md={4}>
                <Card className="border-0 bg-light">
                  <Card.Body>
                    <h5 className="mb-4">Scheme Details</h5>
                        
                    <div className="mb-3">
                      <div className="text-muted small">Minimum Purchase</div>
                      <div className="h5 text-primary fw-bold">
                        {selectedScheme.minPurchase}
                      </div>
                    </div>
                    
                    <div className="mb-3">
                      <div className="text-muted small">Maximum Cashback</div>
                      <div className="h5 text-danger fw-bold">
                        {selectedScheme.maxCashback}
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <div className="text-muted small">Validity</div>
                      <div className="h5 text-warning fw-bold">
                        {selectedScheme.validity}
                      </div>
                    </div>

                    {/* MyEntries Link */}
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            {/* Terms & Conditions */}
          </Card.Body>
        </Card>
      )}

      {/* Purchase Modal - Updated to match image */}
      <Modal show={purchaseModal} onHide={() => setPurchaseModal(false)} size="lg">
        <Modal.Header closeButton className="border-0">
          <Modal.Title className="fw-bold">Confirm Cashback Purchase</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pt-0">
          {selectedScheme && (
            <>
              <Alert variant="info" className="mb-4">
                Please review the purchase details before confirming.
              </Alert>

              {/* Cashback Offer Details */}
              <Card className="mb-4 border-0 shadow-sm">
                <Card.Body>
                  <h6 className="mb-3 fw-bold">
                    <FaGift className="me-2 text-primary" />
                    Cashback Offer Details
                  </h6>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div>
                      <h5 className="fw-bold mb-1">{selectedScheme.name}</h5>
                      <p className="text-muted small mb-0">
                        {selectedScheme.description || "Bill / day"}
                      </p>
                    </div>
                  </div>
                </Card.Body>
              </Card>

              <hr className="my-4" />

              <Form onSubmit={handlePurchaseSubmit}>
                {/* Bill Amount Input */}
                <div className="mb-4">
                  <h6 className="fw-bold mb-3">
                    <FaMoneyBillWave className="me-2 text-primary" />
                    Purchase Details
                  </h6>
                  <div className="mb-3">
                    <Form.Label className="fw-bold">
                      Bill Amount (Minimum: {selectedScheme.minPurchase})
                    </Form.Label>
                    <InputGroup>
                      <InputGroup.Text>
                        <FaRupeeSign />
                      </InputGroup.Text>
                      <Form.Control
                        type="number"
                        value={purchaseData.billAmount}
                        onChange={(e) => setPurchaseData({...purchaseData, billAmount: e.target.value})}
                        required
                        min={selectedScheme.minPurchase?.replace(/[^0-9]/g, '') || 2000}
                        placeholder="Enter bill amount"
                      />
                    </InputGroup>
                  </div>
                </div>

                {/* Upload Bill Proof */}
                <div className="mb-4">
                  <h6 className="fw-bold mb-3">
                    <FaUpload className="me-2 text-primary" />
                    Upload Bill Proof
                  </h6>
                  <div className="border rounded p-4 text-center">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      accept=".png,.jpg,.jpeg,.pdf"
                      style={{ display: 'none' }}
                    />
                    
                    {purchaseData.uploadedFile ? (
                      <div className="text-center">
                        <FaFileInvoice className="display-4 text-success mb-3" />
                        <p className="fw-bold mb-2">{purchaseData.fileName}</p>
                        <div className="d-flex justify-content-center gap-2">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => fileInputRef.current?.click()}
                          >
                            Change File
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={handleRemoveFile}
                          >
                            Remove
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <FaUpload className="display-4 text-muted mb-3" />
                        <p className="text-muted mb-3">Drag & drop or click to upload</p>
                        <Button
                          variant="outline-primary"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          Choose File
                        </Button>
                        <p className="text-muted small mt-2 mb-0">
                          Supported: PNG, JPG, JPEG, PDF (Max: 5MB)
                        </p>
                      </>
                    )}
                  </div>
                </div>

                <hr className="my-4" />

                {/* Cashback Calculation */}
                <Card className="mb-4 border-0 bg-light">
                  <Card.Body>
                    <h6 className="fw-bold mb-3">
                      <FaReceipt className="me-2 text-primary" />
                      Cashback Calculation
                    </h6>
                    <div className="d-flex justify-content-between mb-2">
                      <span>Bill Amount:</span>
                      <span className="fw-bold">{formatCurrency(parseFloat(purchaseData.billAmount) || 0)}</span>
                    </div>
                    <div className="d-flex justify-content-between mb-2">
                      <span>Expected Cashback:</span>
                      <span className="fw-bold text-success">
                        {formatCurrency(selectedScheme.maxCashback ? parseFloat(selectedScheme.maxCashback.replace(/[^0-9]/g, '')) : 50)}
                      </span>
                    </div>
                    <div className="d-flex justify-content-between mb-2 pt-2 border-top">
                      <span className="fw-bold">Total Fixed:</span>
                      <span className="fw-bold text-primary">
                        {formatCurrency(parseFloat(purchaseData.billAmount) || 0)}
                      </span>
                    </div>
                  </Card.Body>
                </Card>      

                <div className="d-flex gap-3">
                  <Button
                    variant="outline-secondary"
                    onClick={() => setPurchaseModal(false)}
                    className="flex-grow-1 py-2"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="success"
                    className="flex-grow-1 py-2"
                    disabled={!purchaseData.billAmount || !purchaseData.uploadedFile}
                  >
                    Confirm Purchase - {selectedScheme.price || "₹50"}
                  </Button>
                </div>
              </Form>
            </>
          )}
        </Modal.Body>
      </Modal>

      {/* Help Section */}
      <Card className="mt-4 border-0 shadow">
        <Card.Body>
          <h3 className="mb-4">How ECB Works</h3>
          <Row>
            <Col md={3} className="mb-3">
              <div className="text-center p-3">
                <div className="display-6 text-primary mb-3">1</div>
                <h5>Choose ECB</h5>
                <p className="text-muted small">
                  Select from various cashback schemes
                </p>
              </div>
            </Col>
            <Col md={3} className="mb-3">
              <div className="text-center p-3">
                <div className="display-6 text-danger mb-3">2</div>
                <h5>Make Purchase</h5>
                <p className="text-muted small">
                  Shop from partner stores
                </p>
              </div>
            </Col>
            <Col md={3} className="mb-3">
              <div className="text-center p-3">
                <div className="display-6 text-warning mb-3">3</div>
                <h5>Earn Cashback</h5>
                <p className="text-muted small">
                  Get cashback within 24 hours
                </p>
              </div>
            </Col>
            <Col md={3} className="mb-3">
              <div className="text-center p-3">
                <div className="display-6 text-success mb-3">4</div>
                <h5>Withdraw Money</h5>
                <p className="text-muted small">
                  Transfer to bank or use for next purchase
                </p>
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default ECB;