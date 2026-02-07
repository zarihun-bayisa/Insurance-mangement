import { useEffect, useState } from 'react';

function ClaimList({ authHeader }) {
  const [claims, setClaims] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [newClaim, setNewClaim] = useState({
    policyId: '',
    incidentDate: '',
    description: '',
    claimAmount: '',
    status: 'Pending',
    isFlagged: false
  });
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchClaims();
    fetchPolicies();
  }, []);

  const fetchClaims = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/claims', {
        headers: { 'Authorization': authHeader }
      });
      if (response.ok) {
        const data = await response.json();
        setClaims(data);
      }
    } catch (error) {
      console.error('Error fetching claims:', error);
    }
  };

  const fetchPolicies = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/policies', {
        headers: { 'Authorization': authHeader }
      });
      if (response.ok) {
        const data = await response.json();
        setPolicies(data);
      }
    } catch (error) {
      console.error('Error fetching policies:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewClaim(prevState => ({ ...prevState, [name]: value }));
  };

  const resetForm = () => {
    setNewClaim({
      policyId: '',
      incidentDate: '',
      description: '',
      claimAmount: '',
      status: 'Pending',
      isFlagged: false
    });
    setEditingId(null);
  };

  const handleSubmitClaim = async (e) => {
    e.preventDefault();
    const payload = {
        ...newClaim,
        policy: newClaim.policyId ? { id: newClaim.policyId } : null
    };

    const url = editingId 
      ? `http://localhost:8080/api/claims/${editingId}`
      : 'http://localhost:8080/api/claims';
    
    const method = editingId ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method: method,
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        resetForm();
        setShowForm(false);
        fetchClaims();
      }
    } catch (error) {
      console.error('Error saving claim:', error);
    }
  };

  const handleEditClick = (claim) => {
    setNewClaim({
      policyId: claim.policy ? claim.policy.id : '',
      incidentDate: claim.incidentDate,
      description: claim.description,
      claimAmount: claim.claimAmount,
      status: claim.status,
      isFlagged: claim.isFlagged || false
    });
    setEditingId(claim.id);
    setShowForm(true);
  };

  return (
    <div>
      <h2 className="mb-4">Claims Processing</h2>
      {showForm ? (
        <div className="card mb-4 shadow-sm">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center mb-3">
               <h5 className="card-title mb-0">{editingId ? 'Process Claim' : 'File New Claim'}</h5>
               <button className="btn btn-secondary" onClick={() => { resetForm(); setShowForm(false); }}>Back to List</button>
            </div>
            <form onSubmit={handleSubmitClaim} className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Policy</label>
                <select className="form-select" name="policyId" value={newClaim.policyId} onChange={handleInputChange} required>
                  <option value="">Select Policy</option>
                  {policies.map(policy => (
                    <option key={policy.id} value={policy.id}>{policy.policyNumber} ({policy.type})</option>
                  ))}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label">Incident Date</label>
                <input type="date" className="form-control" name="incidentDate" value={newClaim.incidentDate} onChange={handleInputChange} required />
              </div>
              <div className="col-md-6">
                <label className="form-label">Claim Amount ($)</label>
                <input type="number" className="form-control" name="claimAmount" value={newClaim.claimAmount} onChange={handleInputChange} required />
              </div>
              <div className="col-md-6">
                <label className="form-label">Status</label>
                <select className="form-select" name="status" value={newClaim.status} onChange={handleInputChange}>
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
              <div className="col-md-12">
                <label className="form-label">Upload Evidence (Photos/Reports)</label>
                <input type="file" className="form-control" />
              </div>
              <div className="col-12">
                <label className="form-label">Description / Reason</label>
                <textarea className="form-control" name="description" value={newClaim.description} onChange={handleInputChange} rows="3" required></textarea>
              </div>
              <div className="col-12">
                <button type="submit" className="btn btn-primary w-100">{editingId ? 'Update Claim' : 'Submit Claim'}</button>
              </div>
            </form>
          </div>
        </div>
      ) : (
        <>
          <button className="btn btn-danger mb-3" onClick={() => { resetForm(); setShowForm(true); }}>File New Claim</button>
          <div className="table-responsive">
            <table className="table table-striped table-bordered table-hover w-100">
              <thead className="table-dark">
                <tr>
                  <th>Claim ID</th>
                  <th>Policy</th>
                  <th>Date & Desc</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {claims.map(claim => (
                  <tr key={claim.id}>
                    <td>{claim.id}</td>
                    <td>{claim.policy ? claim.policy.policyNumber : 'N/A'}</td>
                    <td>{claim.incidentDate}<br/><small>{claim.description}</small></td>
                    <td>
                      ${claim.claimAmount}
                      {claim.isFlagged && <span className="badge bg-danger ms-2">⚠️ Suspicious</span>}
                    </td>
                    <td>
                      <span className={`badge ${claim.status === 'Approved' ? 'bg-success' : claim.status === 'Rejected' ? 'bg-danger' : 'bg-warning'}`}>
                        {claim.status}
                      </span>
                    </td>
                    <td>
                      <button onClick={() => handleEditClick(claim)} className="btn btn-sm btn-info me-2">Process</button>
                      <button className="btn btn-sm btn-outline-danger" title="Flag for Fraud">🚩</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
export default ClaimList;