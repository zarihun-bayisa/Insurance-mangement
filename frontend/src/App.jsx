import { useState, useEffect } from 'react';
import Login from './Login';
import ClientList from './ClientList';
import PolicyList from './PolicyList';
import PaymentList from './PaymentList';
import ClaimList from './ClaimList';
import AgentList from './AgentList';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authHeader, setAuthHeader] = useState('');
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [stats, setStats] = useState({
    totalClients: 0,
    activePolicies: 0,
    totalPremiums: 0,
    pendingClaims: 0
  });

  useEffect(() => {
    if (isAuthenticated && currentPage === 'dashboard') {
      fetchStats();
    }
  }, [isAuthenticated, currentPage]);

  const fetchStats = async () => {
    try {
      const headers = { 'Authorization': authHeader };
      const [clients, policies, payments, claims] = await Promise.all([
        fetch('http://localhost:8080/api/clients', { headers }).then(res => res.json()),
        fetch('http://localhost:8080/api/policies', { headers }).then(res => res.json()),
        fetch('http://localhost:8080/api/payments', { headers }).then(res => res.json()),
        fetch('http://localhost:8080/api/claims', { headers }).then(res => res.json())
      ]);

      // Calculate expiring policies (e.g., within 30 days)
      const now = new Date();
      const thirtyDaysFromNow = new Date(now.setDate(now.getDate() + 30));

      setStats({
        totalClients: Array.isArray(clients) ? clients.length : 0,
        activePolicies: Array.isArray(policies) ? policies.filter(p => p.status === 'Active').length : 0,
        totalPremiums: Array.isArray(payments) ? payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0) : 0,
        pendingClaims: Array.isArray(claims) ? claims.filter(c => c.status === 'Pending').length : 0,
        expiringSoon: Array.isArray(policies) ? policies.filter(p => p.status === 'Active' && new Date(p.endDate) < thirtyDaysFromNow).length : 0
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const handleLogin = (username, password) => {
    const header = 'Basic ' + btoa(username + ':' + password);
    setAuthHeader(header);
    setIsAuthenticated(true);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setAuthHeader('');
    setCurrentPage('dashboard');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="App">
      {!isAuthenticated ? (
        <Login onLogin={handleLogin} />
      ) : (
        <div className="d-flex" style={{ minHeight: '100vh' }}>
          <div className="d-flex flex-column flex-shrink-0 p-3 text-white bg-dark" style={{ width: '250px' }}>
            <a href="/" className="d-flex align-items-center mb-3 mb-md-0 me-md-auto text-white text-decoration-none" onClick={(e) => { e.preventDefault(); setCurrentPage('dashboard'); }}>
              <span className="fs-4">Insurance App</span>
            </a>
            <hr />
            <ul className="nav nav-pills flex-column mb-auto">
              <li className="nav-item">
                <button className={`nav-link text-white w-100 text-start ${currentPage === 'dashboard' ? 'active' : ''}`} onClick={() => setCurrentPage('dashboard')}>
                  Dashboard
                </button>
              </li>
              <li className="nav-item">
                <button className={`nav-link text-white w-100 text-start ${currentPage === 'clients' ? 'active' : ''}`} onClick={() => setCurrentPage('clients')}>
                  Clients
                </button>
              </li>
              <li className="nav-item">
                <button className={`nav-link text-white w-100 text-start ${currentPage === 'policies' ? 'active' : ''}`} onClick={() => setCurrentPage('policies')}>
                  Policies
                </button>
              </li>
              <li className="nav-item">
                <button className={`nav-link text-white w-100 text-start ${currentPage === 'payments' ? 'active' : ''}`} onClick={() => setCurrentPage('payments')}>
                  Payments
                </button>
              </li>
              <li className="nav-item">
                <button className={`nav-link text-white w-100 text-start ${currentPage === 'claims' ? 'active' : ''}`} onClick={() => setCurrentPage('claims')}>
                  Claims
                </button>
              </li>
              <li className="nav-item">
                <button className={`nav-link text-white w-100 text-start ${currentPage === 'agents' ? 'active' : ''}`} onClick={() => setCurrentPage('agents')}>
                  Agents
                </button>
              </li>
            </ul>
            <hr />
            <div>
              <button className="btn btn-danger w-100" onClick={handleLogout}>Logout</button>
            </div>
          </div>
          <div className="flex-grow-1 p-4 bg-light overflow-auto" style={{ maxHeight: '100vh' }}>
            <div className="w-100">
              {currentPage === 'dashboard' && (
                <div className="text-center mt-5">
                  <h1>Welcome to the Dashboard</h1>
                  <p className="lead">Manage your clients and insurance policies efficiently.</p>
                  
                  <div className="row mt-5 mb-4">
                    <div className="col-md-3">
                      <div className="card text-white bg-primary mb-3 shadow">
                        <div className="card-header">Total Customers</div>
                        <div className="card-body">
                          <h2 className="card-title">{stats.totalClients}</h2>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-3">
                      <div className="card text-white bg-success mb-3 shadow">
                        <div className="card-header">Active Policies</div>
                        <div className="card-body">
                          <h2 className="card-title">{stats.activePolicies}</h2>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-3">
                      <div className="card text-white bg-warning mb-3 shadow">
                        <div className="card-header text-dark">Total Premiums</div>
                        <div className="card-body text-dark">
                          <h2 className="card-title">${stats.totalPremiums}</h2>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-3">
                      <div className="card text-white bg-danger mb-3 shadow">
                        <div className="card-header">Pending Claims</div>
                        <div className="card-body">
                          <h2 className="card-title">{stats.pendingClaims}</h2>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-12 mt-3">
                      <div className="alert alert-warning shadow-sm d-flex justify-content-between align-items-center">
                        <div>
                          <strong>🔔 Notifications:</strong> You have {stats.expiringSoon} policies expiring in the next 30 days.
                        </div>
                        <button className="btn btn-sm btn-outline-dark" onClick={() => setCurrentPage('policies')}>View Policies</button>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <button className="btn btn-lg btn-info text-white me-3" onClick={() => setCurrentPage('clients')}>Manage Clients</button>
                    <button className="btn btn-lg btn-success" onClick={() => setCurrentPage('policies')}>Manage Policies</button>
                    <button className="btn btn-lg btn-warning text-dark me-3 mt-3" onClick={() => setCurrentPage('payments')}>Payments</button>
                    <button className="btn btn-lg btn-danger mt-3" onClick={() => setCurrentPage('claims')}>Claims</button>
                    <button className="btn btn-lg btn-dark mt-3 ms-3" onClick={() => setCurrentPage('agents')}>Agents</button>
                    <button className="btn btn-lg btn-secondary mt-3 ms-3" onClick={handlePrint}>Print Report</button>
                  </div>
                </div>
              )}
              {currentPage === 'clients' && <ClientList authHeader={authHeader} />}
              {currentPage === 'policies' && <PolicyList authHeader={authHeader} />}
              {currentPage === 'payments' && <PaymentList authHeader={authHeader} />}
              {currentPage === 'claims' && <ClaimList authHeader={authHeader} />}
              {currentPage === 'agents' && <AgentList authHeader={authHeader} />}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;