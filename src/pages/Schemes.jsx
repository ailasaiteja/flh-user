import React, { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, Button, Badge, Form, 
  Modal, Alert, Tab, Tabs, Image 
} from 'react-bootstrap';
import { FaCalendar, FaMoneyBillWave, FaClock, FaRupeeSign, FaUserCheck } from 'react-icons/fa';
import { makePaymentFromWallet, userWallet } from '../data/walletData';
import { addNewEntry, getEntryReference } from '../utils/entryUtiles'; 
import { privateSchemes } from '../data/schemesData';

// Simplified private schemes data

const Schemes = () => {
  const [schemes] = useState(privateSchemes);
  const [selectedScheme, setSelectedScheme] = useState(null);
  const [applyData, setApplyData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    amount: ''
  });
  const [activeTab, setActiveTab] = useState('active');
  const [wallet, setWallet] = useState(userWallet);
  const [showModal, setShowModal] = useState(false);

  // Sync wallet with centralized wallet
  useEffect(() => {
    setWallet({ ...userWallet });
  }, []);

  // Filter schemes based on active tab
  const filteredSchemes = schemes.filter(scheme => 
    activeTab === 'active' ? scheme.status === 'Active' : scheme.status === 'Completed'
  );

  const handleApply = (scheme) => {
    if (scheme.status === 'Completed') {
      alert('This scheme is no longer available for investment.');
      return;
    }
    setSelectedScheme(scheme);
    setApplyData({
      ...applyData,
      amount: scheme.minAmount.toString()
    });
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!selectedScheme) return;
    
    if (selectedScheme.status === 'Completed') {
      alert('This scheme is closed for applications.');
      return;
    }
    
    const processingFee = selectedScheme.processingFee;
    const investmentAmount = parseInt(applyData.amount);
    const totalAmount = processingFee + investmentAmount;
    
    if (wallet.balance < totalAmount) {
      alert(`Insufficient balance! Required: ₹${totalAmount}, Available: ₹${wallet.balance}`);
      return;
    }
    
    try {
      // Make payment from wallet
      makePaymentFromWallet(
        processingFee,
        `Scheme Application: ${selectedScheme.name}`,
        'private-scheme'
      );
      
      // ADD ENTRY TO MYENTRIES
      addNewEntry({
        title: selectedScheme.name,
        description: `Private Investment Scheme - ${selectedScheme.returns}`,
        category: 'scheme',
        type: 'Scheme Application',
        amount: processingFee,
        status: 'Applied',
        quantity: 1,
        investmentAmount: investmentAmount,
        returns: selectedScheme.returns,
        duration: selectedScheme.duration,
        reference: getEntryReference('scheme')
      });

      // Update wallet state
      setWallet({ ...userWallet });

      // Show success message
      alert(`✅ Application submitted successfully!\n\n• Scheme: ${selectedScheme.name}\n• Processing Fee: ₹${processingFee}\n• Investment: ₹${investmentAmount}\n• Entry has been added to My Entries`);
      
      // Reset form and close modal
      setSelectedScheme(null);
      setShowModal(false);
      setApplyData({
        name: '',
        email: '',
        phone: '',
        address: '',
        amount: ''
      });

    } catch (error) {
      alert('❌ Payment failed: ' + error.message);
    }
  };

  const navigateToMyEntries = () => {
    window.location.href = '/my-entries';
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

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
                    <FaMoneyBillWave className="me-3" />
                    Schemes Investment 
                  </h1>
                  <p className="mb-0 opacity-75">
                    Invest in simple weekly, monthly, and yearly plans. All applications appear in MyEntries.
                  </p>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Wallet Balance & Navigation */}
      {/* Scheme Tabs */}
      <Card className="mb-4 border-0 shadow">
        <Card.Body>
          <Tabs
            activeKey={activeTab}
            onSelect={(k) => setActiveTab(k)}
            className="mb-3"
          >
            <Tab eventKey="active" title={
              <>
                Active Schemes
                <Badge bg="success" className="ms-2">
                  {schemes.filter(s => s.status === 'Active').length}
                </Badge>
              </>
            }>
              <div className="mt-3">
                {filteredSchemes.length === 0 ? (
                  <Alert variant="info">
                    <Alert.Heading>No Active Schemes</Alert.Heading>
                    <p>There are no active schemes available at the moment. Please check back later.</p>
                  </Alert>
                ) : null}
              </div>
            </Tab>
            <Tab eventKey="completed" title={
              <>
                Completed Schemes
                <Badge bg="secondary" className="ms-2">
                  {schemes.filter(s => s.status === 'Completed').length}
                </Badge>
              </>
            }>
              <div className="mt-3">
                {filteredSchemes.length === 0 ? (
                  <Alert variant="info">
                    <Alert.Heading>No Completed Schemes</Alert.Heading>
                    <p>There are no completed schemes available at the moment.</p>
                  </Alert>
                ) : null}
              </div>
            </Tab>
          </Tabs>
        </Card.Body>
      </Card>

      {/* Schemes Grid */}
      <Row>
        {filteredSchemes.map(scheme => (
          <Col key={scheme.id} md={6} lg={4} className="mb-4">
            <Card className={`h-100 border-0 shadow-sm ${scheme.status === 'Active' ? 'border-top border-primary border-3' : 'border-top border-secondary border-3'}`}>
              <Card.Header className={`d-flex justify-content-between align-items-center ${scheme.status === 'Active' ? 'bg-primary text-white' : 'bg-secondary text-white'}`}>
                <Card.Title className="mb-0">{scheme.name}</Card.Title>
                <Badge bg={scheme.status === 'Active' ? 'success' : 'secondary'}>
                  {scheme.category}
                </Badge>
              </Card.Header>
              
              <Card.Body>
                <div className="d-flex align-items-start mb-3">
                  <Image 
                    src={scheme.image} 
                    alt={scheme.name}
                    rounded
                    style={{ width: '80px', height: '80px', objectFit: 'cover' }}
                    className="me-3"
                  />
                  <div>
                    <Card.Text className="text-muted small mb-2">
                      {scheme.description}
                    </Card.Text>
                  </div>
                </div>

                {/* Scheme Details */}
                <Card className="mb-3 bg-light border-0">
                  <Card.Body className="p-3">
                    <Row>
                      <Col xs={6} className="mb-2">
                        <div className="text-muted small">Amount</div>
                        <div className="fw-bold">{scheme.amount}</div>
                      </Col>
                      <Col xs={6} className="mb-2">
                        <div className="text-muted small">Duration</div>
                        <div className="fw-bold">{scheme.duration}</div>
                      </Col>
                      <Col xs={12} className="mb-2">
                        <div className="text-muted small">
                          <FaClock className="me-2" />
                          Deadline
                        </div>
                        <div className={`fw-bold ${scheme.status === 'Active' ? 'text-danger' : 'text-muted'}`}>
                          {scheme.deadline}
                        </div>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>

                {/* MyEntries Info */}

                {/* Action Button */}
                <Button
                  variant={scheme.status === 'Active' ? 'primary' : 'secondary'}
                  onClick={() => handleApply(scheme)}
                  disabled={scheme.status === 'Completed' || wallet.balance < (scheme.processingFee + scheme.minAmount)}
                  className="w-100"
                >
                  {scheme.status === 'Completed' ? 'Scheme Closed' : 
                   wallet.balance < (scheme.processingFee + scheme.minAmount) ? 'Insufficient Balance' : 'Join Now'}
                </Button>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Application Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Apply for {selectedScheme?.name}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedScheme && (
            <>
              {/* Scheme Summary */}
              <Card className="mb-4 border-primary">
                <Card.Body>
                  <h5 className="mb-3">Scheme Details</h5>
                  <Row>
                    <Col md={6}>
                      <div className="text-muted small">Scheme Name</div>
                      <div className="fw-bold">{selectedScheme.name}</div>
                    </Col>
                    <Col md={6}>
                      <div className="text-muted small">Category</div>
                      <div className="fw-bold">{selectedScheme.category}</div>
                    </Col>
                  </Row>
                  <Row className="mt-2">
                    <Col md={6}>
                      <div className="text-muted small">Processing Fee</div>
                      <div className="fw-bold text-danger">{formatCurrency(selectedScheme.processingFee)}</div>
                    </Col>
                    <Col md={6}>
                      <div className="text-muted small">Minimum Amount</div>
                      <div className="fw-bold text-success">{formatCurrency(selectedScheme.minAmount)}</div>
                    </Col>
                  </Row>
                  <Row className="mt-2">
                    <Col>
                      <div className="text-muted small">Expected Returns</div>
                      <div className="fw-bold text-warning">{selectedScheme.returns}</div>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              {/* MyEntries Notification */}

              {/* Application Form */}
              <Form onSubmit={handleSubmit}>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Full Name *</Form.Label>
                      <Form.Control
                        type="text"
                        value={applyData.name}
                        onChange={(e) => setApplyData({...applyData, name: e.target.value})}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Email *</Form.Label>
                      <Form.Control
                        type="email"
                        value={applyData.email}
                        onChange={(e) => setApplyData({...applyData, email: e.target.value})}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Phone Number *</Form.Label>
                      <Form.Control
                        type="tel"
                        value={applyData.phone}
                        onChange={(e) => setApplyData({...applyData, phone: e.target.value})}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Investment Amount (₹) *</Form.Label>
                      <Form.Control
                        type="number"
                        value={applyData.amount}
                        onChange={(e) => setApplyData({...applyData, amount: e.target.value})}
                        required
                        min={selectedScheme.minAmount}
                      />
                      <Form.Text className="text-muted">
                        Minimum: {formatCurrency(selectedScheme.minAmount)}
                      </Form.Text>
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-4">
                  <Form.Label>Address *</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    value={applyData.address}
                    onChange={(e) => setApplyData({...applyData, address: e.target.value})}
                    required
                  />
                </Form.Group>

                {/* Payment Summary */}
                <Card className="mb-4 border-warning">
                  <Card.Body>
                    <h6 className="mb-3">Payment Summary</h6>
                    <div className="d-flex justify-content-between mb-2">
                      <span>Processing Fee</span>
                      <span className="fw-bold text-danger">{formatCurrency(selectedScheme.processingFee)}</span>
                    </div>
                    <div className="d-flex justify-content-between mb-2">
                      <span>Investment Amount</span>
                      <span className="fw-bold text-success">{formatCurrency(parseInt(applyData.amount) || 0)}</span>
                    </div>
                    <div className="d-flex justify-content-between mb-2 pt-2 border-top">
                      <span className="fw-bold">Total to Pay</span>
                      <span className="h5 text-danger fw-bold">
                        {formatCurrency(selectedScheme.processingFee + (parseInt(applyData.amount) || 0))}
                      </span>
                    </div>
                  </Card.Body>
                </Card>

                <div className="d-flex gap-2">
                  <Button
                    variant="outline-secondary"
                    onClick={() => setShowModal(false)}
                    className="flex-grow-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={wallet.balance < (selectedScheme.processingFee + parseInt(applyData.amount || 0))}
                    className="flex-grow-1"
                  >
                    <FaUserCheck className="me-2" />
                    Submit Application
                  </Button>
                </div>
              </Form>
            </>
          )}
        </Modal.Body>
      </Modal>

      {/* Info Section */}
      <Card className="mt-4 border-0 shadow">
        <Card.Body>
          <h3 className="mb-4 text-center">Why Choose Our Schemes</h3>
          <Row>
            <Col md={4} className="mb-3">
              <Card className="border-0 text-center h-100">
                <Card.Body>
                  <div className="display-5 text-primary mb-3">
                    <FaCalendar />
                  </div>
                  <h5>Flexible Terms</h5>
                  <Card.Text className="text-muted">
                    Choose from weekly, monthly, or yearly investment plans that suit your financial goals
                  </Card.Text>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4} className="mb-3">
              <Card className="border-0 text-center h-100">
                <Card.Body>
                  <div className="display-5 text-success mb-3">
                    <FaMoneyBillWave />
                  </div>
                  <h5>Guaranteed Returns</h5>
                  <Card.Text className="text-muted">
                    Fixed returns as per your chosen scheme with transparent terms and conditions
                  </Card.Text>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4} className="mb-3">
              <Card className="border-0 text-center h-100">
                <Card.Body>
                  <div className="display-5 text-danger mb-3">🛡️</div>
                  <h5>Safe & Secure</h5>
                  <Card.Text className="text-muted">
                    Your investments are protected and managed professionally with regular updates
                  </Card.Text>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* MyEntries CTA */}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Schemes;