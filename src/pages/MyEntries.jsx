import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Container, Row, Col, Card, Table, Button, Badge,  Modal, Alert
} from 'react-bootstrap';
import { 
  FaEye, FaDownload, FaTrash, FaFileExport, FaFilter, FaSort 
} from 'react-icons/fa';

const MyEntries = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [entries, setEntries] = useState([]);
  const [showClearModal, setShowClearModal] = useState(false);
  const [filteredEntries, setFilteredEntries] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });
  const navigate = useNavigate();

  // Load entries from localStorage on component mount
  useEffect(() => {
    loadEntries();
  }, []);

  // Listen for new entries from other components
  useEffect(() => {
    const handleNewEntry = (event) => {
      if (event.detail && event.detail.type === 'NEW_ENTRY') {
        loadEntries();
      }
    };

    window.addEventListener('new-entry', handleNewEntry);
    return () => window.removeEventListener('new-entry', handleNewEntry);
  }, []);

  // Filter entries when activeTab or entries change
  useEffect(() => {
    let filtered = entries;
    
    if (activeTab !== 'all') {
      filtered = entries.filter(entry => entry.category === activeTab);
    }
    
    // Apply sorting
    filtered.sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
    
    setFilteredEntries(filtered);
  }, [activeTab, entries, sortConfig]);

  const loadEntries = () => {
    const storedEntries = JSON.parse(localStorage.getItem('userEntries') || '[]');
    setEntries(storedEntries);
  };

  const getStatusColor = (status) => {
    const statusLower = status.toLowerCase();
    if (statusLower.includes('delivered') || statusLower.includes('approved') || statusLower.includes('success')) 
      return 'success';
    if (statusLower.includes('processing') || statusLower.includes('pending') || statusLower.includes('under review')) 
      return 'warning';
    if (statusLower.includes('participated') || statusLower.includes('registered') || statusLower.includes('confirmed')) 
      return 'info';
    if (statusLower.includes('cancelled') || statusLower.includes('rejected') || statusLower.includes('failed')) 
      return 'danger';
    if (statusLower.includes('completed')) 
      return 'secondary';
    return 'light';
  };

  const getCategoryIcon = (category) => {
    switch(category) {
      case 'electronics': return '📱';
      case 'lucky-draw': return '🎰';
      case 'ecb': return '🏦';
      case 'scheme': return '📜';
      case 'products': return '🛍️';
      default: return '📋';
    }
  };

  const getCategoryName = (category) => {
    switch(category) {
      case 'electronics': return 'Lucky Draws';
      case 'lucky-draw': return 'Lucky Draws';
      case 'ecb': return 'ECB';
      case 'scheme': return 'Schemes';
      case 'products': return 'Products';
      default: return 'General';
    }
  };

  const getCategoryLink = (category) => {
    switch(category) {
      case 'electronics':
      case 'lucky-draw': return '/lucky-draws';
      case 'ecb': return '/ecb';
      case 'scheme': return '/schemes';
      case 'products': return '/products';
      default: return '/';
    }
  };

  const getCategoryCount = (category) => {
    if (category === 'all') return entries.length;
    return entries.filter(entry => entry.category === category).length;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  const calculateStats = () => {
    const stats = {
      totalEntries: entries.length,
      totalAmount: entries.reduce((sum, entry) => sum + (entry.amount || 0), 0),
      byCategory: {
        'products': 0,
        'lucky-draw': 0,
        'ecb': 0,
        'scheme': 0
      }
    };

    entries.forEach(entry => {
      if (stats.byCategory[entry.category] !== undefined) {
        stats.byCategory[entry.category]++;
      }
    });

    return stats;
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleViewDetails = (entry) => {
    // Navigate to the appropriate page based on category
    const route = getCategoryLink(entry.category);
    navigate(route);
  };

  const handleDownloadReceipt = (entry) => {
    // Generate and download receipt
    const receiptContent = `
      Receipt for ${entry.title}
      ----------------------------------
      Reference: ${entry.reference}
      Date: ${formatDate(entry.date)}
      Amount: ${formatCurrency(entry.amount)}
      Status: ${entry.status}
      Category: ${getCategoryName(entry.category)}
      ----------------------------------
      Thank you for your entry!
    `;
    
    const blob = new Blob([receiptContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt-${entry.reference}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleClearAll = () => {
    localStorage.removeItem('userEntries');
    setEntries([]);
    setShowClearModal(false);
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(entries, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `my-entries-${new Date().toISOString().split('T')[0]}.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const stats = calculateStats();

  const categories = [
    { id: 'lucky-draw', name: 'Lucky Draws', icon: '🎰' },
    { id: 'ecb', name: 'ECB', icon: '🏦' },
    { id: 'scheme', name: 'Schemes', icon: '📜' },
    { id: 'products', name: 'Products', icon: '🛍️' }
  ];

  return (
    <Container fluid className="py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <Card className="border-0 shadow">
            <Card.Body className="bg-primary text-white rounded">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h1 className="mb-2">
                    <span className="me-3">📋</span>
                    My Entries
                  </h1>
                  <p className="mb-0 opacity-75">
                    Track all your applications, purchases, and participations
                  </p>
                </div>
                <Badge pill bg="light" text="dark" className="fs-5 px-3 py-2">
                  {stats.totalEntries} Entries
                </Badge>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Stats Cards */}
      <Row className="mb-4 g-3">
        <Col md={3} sm={6}>
          <Card className="h-100 border-0 shadow-sm">
            <Card.Body className="text-center">
              <div className="fs-1 mb-2">🛍️</div>
              <Card.Title className="fs-4">{stats.byCategory['products'] || 0}</Card.Title>
              <Card.Text className="text-muted">Products</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6}>
          <Card className="h-100 border-0 shadow-sm">
            <Card.Body className="text-center">
              <div className="fs-1 mb-2">🎰</div>
              <Card.Title className="fs-4">
                {(stats.byCategory['lucky-draw'] || 0) + (stats.byCategory['electronics'] || 0)}
              </Card.Title>
              <Card.Text className="text-muted">Lucky Draws</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6}>
          <Card className="h-100 border-0 shadow-sm">
            <Card.Body className="text-center">
              <div className="fs-1 mb-2">🏦</div>
              <Card.Title className="fs-4">{stats.byCategory['ecb'] || 0}</Card.Title>
              <Card.Text className="text-muted">ECB Applications</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6}>
          <Card className="h-100 border-0 shadow-sm">
            <Card.Body className="text-center">
              <div className="fs-1 mb-2">📜</div>
              <Card.Title className="fs-4">{stats.byCategory['scheme'] || 0}</Card.Title>
              <Card.Text className="text-muted">Schemes</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Total Amount Card */}
      <Row className="mb-4">
        <Col>
          <Card className="border-0 shadow-sm bg-light">
            <Card.Body className="py-3">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-1">Total Amount</h6>
                  <h3 className="mb-0 text-success">{formatCurrency(stats.totalAmount)}</h3>
                </div>
                <div className="text-end">
                  <small className="text-muted d-block">Average per entry</small>
                  <h5 className="mb-0">
                    {stats.totalEntries > 0 
                      ? formatCurrency(stats.totalAmount / stats.totalEntries)
                      : formatCurrency(0)}
                  </h5>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Category Tabs */}
      <Card className="mb-4 border-0 shadow-sm">
        <Card.Body>
          <h5 className="mb-3 d-flex align-items-center">
            <FaFilter className="me-2" />
            Filter by Category
          </h5>
          <div className="d-flex flex-wrap gap-2">
            {categories.map(category => {
              const count = getCategoryCount(category.id);
              return (
                <Button
                  key={category.id}
                  variant={activeTab === category.id ? "primary" : "outline-primary"}
                  onClick={() => setActiveTab(category.id)}
                  className="d-flex align-items-center"
                >
                  <span className="me-2">{category.icon}</span>
                  {category.name}
                  <Badge bg="light" text="dark" className="ms-2">
                    {count}
                  </Badge>
                </Button>
              );
            })}
          </div>
        </Card.Body>
      </Card>

      {/* Entries Table */}
      <Card className="border-0 shadow-sm">
        <Card.Body>
          {filteredEntries.length === 0 ? (
            <div className="text-center py-5">
              <div className="fs-1 mb-3 text-muted">📭</div>
              <h4 className="text-muted mb-3">No entries found</h4>
              <p className="text-muted mb-4">
                {activeTab === 'all' 
                  ? "You haven't made any entries yet." 
                  : `You haven't made any ${getCategoryName(activeTab).toLowerCase()} entries yet.`
                }
              </p>
              <Button 
                variant="primary" 
                size="lg"
                onClick={() => navigate(getCategoryLink(activeTab !== 'all' ? activeTab : 'products'))}
              >
                Explore {activeTab !== 'all' ? getCategoryName(activeTab) : 'Products'}
              </Button>
            </div>
          ) : (
            <>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                  <h5 className="mb-0">
                    Showing {filteredEntries.length} of {entries.length} entries
                  </h5>
                  <small className="text-muted">
                    Sorted by {sortConfig.key} ({sortConfig.direction === 'asc' ? 'ascending' : 'descending'})
                  </small>
                </div>
                <div className="d-flex gap-2">
                  <Button 
                    variant="outline-primary" 
                    onClick={handleExport}
                    className="d-flex align-items-center"
                  >
                    <FaFileExport className="me-2" />
                    Export
                  </Button>
                  <Button 
                    variant="outline-danger"
                    onClick={() => setShowClearModal(true)}
                    className="d-flex align-items-center"
                  >
                    <FaTrash className="me-2" />
                    Clear All
                  </Button>
                </div>
              </div>

              <div className="table-responsive">
                <Table hover className="align-middle">
                  <thead className="table-light">
                    <tr>
                      <th style={{ width: '5%' }}>#</th>
                      <th style={{ width: '15%' }}>
                        <Button 
                          variant="link" 
                          className="p-0 text-decoration-none text-dark"
                          onClick={() => handleSort('category')}
                        >
                          Category <FaSort className="ms-1" />
                        </Button>
                      </th>
                      <th style={{ width: '20%' }}>
                        <Button 
                          variant="link" 
                          className="p-0 text-decoration-none text-dark"
                          onClick={() => handleSort('title')}
                        >
                          Title <FaSort className="ms-1" />
                        </Button>
                      </th>
                      <th style={{ width: '10%' }}>Type</th>
                      <th style={{ width: '15%' }}>
                        <Button 
                          variant="link" 
                          className="p-0 text-decoration-none text-dark"
                          onClick={() => handleSort('date')}
                        >
                          Date <FaSort className="ms-1" />
                        </Button>
                      </th>
                      <th style={{ width: '10%' }}>
                        <Button 
                          variant="link" 
                          className="p-0 text-decoration-none text-dark"
                          onClick={() => handleSort('amount')}
                        >
                          Amount <FaSort className="ms-1" />
                        </Button>
                      </th>
                      <th style={{ width: '10%' }}>Status</th>
                      <th style={{ width: '10%' }}>Reference</th>
                      <th style={{ width: '15%' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEntries.map((entry, index) => (
                      <tr key={entry.id || index}>
                        <td className="text-muted">{index + 1}</td>
                        <td>
                          <Link 
                            to={getCategoryLink(entry.category)}
                            className="text-decoration-none d-flex align-items-center"
                          >
                            <span className="fs-5 me-2">{getCategoryIcon(entry.category)}</span>
                            <span>{getCategoryName(entry.category)}</span>
                          </Link>
                        </td>
                        <td>
                          <strong>{entry.title}</strong>
                          {entry.description && (
                            <div className="text-muted small mt-1">{entry.description}</div>
                          )}
                        </td>
                        <td>
                          <small className="badge bg-secondary">{entry.type || 'General'}</small>
                        </td>
                        <td>
                          <div>{formatDate(entry.date)}</div>
                          <small className="text-muted">
                            {entry.timestamp ? new Date(entry.timestamp).toLocaleTimeString() : ''}
                          </small>
                        </td>
                        <td>
                          <div className="fw-bold">{formatCurrency(entry.amount)}</div>
                          {entry.quantity && (
                            <small className="text-muted">Qty: {entry.quantity}</small>
                          )}
                        </td>
                        <td>
                          <Badge bg={getStatusColor(entry.status)}>
                            {entry.status}
                          </Badge>
                        </td>
                        <td>
                          <code className="small">{entry.reference}</code>
                        </td>
                        <td>
                          <div className="d-flex gap-2">
                            <Button 
                              variant="outline-primary" 
                              size="sm"
                              onClick={() => handleViewDetails(entry)}
                              className="d-flex align-items-center"
                            >
                              <FaEye className="me-1" /> View
                            </Button>
                            {entry.amount > 0 && (
                              <Button 
                                variant="outline-success" 
                                size="sm"
                                onClick={() => handleDownloadReceipt(entry)}
                                className="d-flex align-items-center"
                              >
                                <FaDownload className="me-1" /> Receipt
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>

              {/* Summary Footer */}
              <Card className="mt-4 bg-light border-0">
                <Card.Body>
                  <Row className="align-items-center">
                    <Col md={6}>
                      <h6>Summary</h6>
                      <div className="text-muted">
                        Showing {filteredEntries.length} of {entries.length} total entries
                      </div>
                      <div className="mt-2">
                        Total Amount in this view: 
                        <span className="fw-bold ms-2">
                          {formatCurrency(filteredEntries.reduce((sum, entry) => sum + (entry.amount || 0), 0))}
                        </span>
                      </div>
                    </Col>
                    <Col md={6} className="text-end">
                      <Button 
                        variant="primary" 
                        onClick={handleExport}
                        className="me-2"
                      >
                        <FaFileExport className="me-2" />
                        Export All Entries
                      </Button>
                      <Button 
                        variant="outline-danger"
                        onClick={() => setShowClearModal(true)}
                      >
                        <FaTrash className="me-2" />
                        Clear All
                      </Button>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </>
          )}
        </Card.Body>
      </Card>

      {/* Recent Activity */}
      {entries.length > 0 && (
        <Card className="mt-4 border-0 shadow-sm">
          <Card.Body>
            <h5 className="mb-4">Recent Activity</h5>
            <div className="row g-3">
              {entries.slice(0, 4).map((entry, index) => (
                <Col md={6} key={index}>
                  <Card className="border h-100">
                    <Card.Body className="d-flex align-items-center">
                      <div className="flex-shrink-0">
                        <div className="bg-primary bg-opacity-10 rounded p-3">
                          <span className="fs-4">{getCategoryIcon(entry.category)}</span>
                        </div>
                      </div>
                      <div className="flex-grow-1 ms-3">
                        <h6 className="mb-1">{entry.title}</h6>
                        <div className="d-flex justify-content-between align-items-center">
                          <small className="text-muted">
                            {formatDate(entry.date)} • {entry.reference}
                          </small>
                          <Badge bg={getStatusColor(entry.status)} className="ms-2">
                            {entry.status}
                          </Badge>
                        </div>
                        {entry.amount > 0 && (
                          <div className="mt-2 fw-bold text-success">
                            {formatCurrency(entry.amount)}
                          </div>
                        )}
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </div>
          </Card.Body>
        </Card>
      )}

      {/* Clear All Confirmation Modal */}
      <Modal show={showClearModal} onHide={() => setShowClearModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Clear All</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Alert variant="warning">
            <Alert.Heading>Warning!</Alert.Heading>
            <p>
              Are you sure you want to clear all entries? This action cannot be undone.
              You will lose all your purchase history, participations, and applications.
            </p>
            <hr />
            <div className="mb-0">
              <strong>Total entries to be deleted:</strong> {entries.length}
              <br />
              <strong>Total amount:</strong> {formatCurrency(stats.totalAmount)}
            </div>
          </Alert>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowClearModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleClearAll}>
            Yes, Clear All
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default MyEntries;