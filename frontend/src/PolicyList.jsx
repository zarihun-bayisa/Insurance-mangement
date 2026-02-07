import { useEffect, useState } from 'react';

function PolicyList({ authHeader }) {
  const [policies, setPolicies] = useState([]);
  const [clients, setClients] = useState([]);
  const [newPolicy, setNewPolicy] = useState({
    policyNumber: '',
    type: 'Car',
    coverageAmount: '',
    premium: '',
    startDate: '',
    endDate: '',
    clientId: '',
    status: 'Pending',
    paymentFrequency: 'Monthly',
    riskDetails: '',
    riskLevel: 'Low'
  });
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchPolicies();
    fetchClients();
    setNewPolicy(prev => ({ ...prev, policyNumber: generatePolicyNumber() }));
  }, []);

  const generatePolicyNumber = () => {
    const year = new Date().getFullYear();
    const random = Math.floor(1000 + Math.random() * 9000);
    return `POL-${year}-${random}`;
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

  const fetchClients = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/clients', {
        headers: { 'Authorization': authHeader }
      });
      if (response.ok) {
        const data = await response.json();
        setClients(data);
      }
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewPolicy(prevState => ({ ...prevState, [name]: value }));
  };

  const resetForm = () => {
    setNewPolicy({
        policyNumber: generatePolicyNumber(),
        type: 'Car',
        coverageAmount: '',
        premium: '',
        startDate: '',
        endDate: '',
        clientId: '',
        status: 'Pending',
        paymentFrequency: 'Monthly',
        riskDetails: '',
        riskLevel: 'Low'
    });
    setEditingId(null);
  };

  const handleSubmitPolicy = async (e) => {
    e.preventDefault();
    
    // Prepare the payload. We need to send the full client object or at least the ID nested correctly if the backend expects it.
    // Based on your entity, you have a `client` field. Usually, sending just the ID requires a specific DTO or backend handling.
    // For simplicity, let's construct the object as the backend likely expects a Client object with an ID.
    const payload = {
        ...newPolicy,
        client: newPolicy.clientId ? { id: newPolicy.clientId } : null
    };

    const url = editingId 
      ? `http://localhost:8080/api/policies/${editingId}`
      : 'http://localhost:8080/api/policies';
    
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
        fetchPolicies();
      } else {
        console.error('Failed to save policy');
      }
    } catch (error) {
      console.error('Error saving policy:', error);
    }
  };

  const handleDeletePolicy = async (id) => {
    try {
      const response = await fetch(`http://localhost:8080/api/policies/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': authHeader }
      });
      if (response.ok) {
        fetchPolicies();
      }
    } catch (error) {
      console.error('Error deleting policy:', error);
    }
  };

  const handleEditClick = (policy) => {
    setNewPolicy({
      policyNumber: policy.policyNumber,
      type: policy.type,
      coverageAmount: policy.coverageAmount,
      premium: policy.premium,
      startDate: policy.startDate,
      endDate: policy.endDate,
      clientId: policy.client ? policy.client.id : '',
      status: policy.status || 'Pending',
      paymentFrequency: policy.paymentFrequency || 'Monthly',
      riskDetails: policy.riskDetails || '',
      riskLevel: policy.riskLevel || 'Low'
    });
    setEditingId(policy.id);
    setShowForm(true);
  };

  const handleRenew = async (policy) => {
    if (!window.confirm(`Renew policy ${policy.policyNumber} for another year?`)) return;
    
    const newEndDate = new Date(policy.endDate);
    newEndDate.setFullYear(newEndDate.getFullYear() + 1);
    
    const updatedPolicy = {
      ...policy,
      startDate: policy.endDate, // New start date is old end date
      endDate: newEndDate.toISOString().split('T')[0],
      status: 'Active'
    };
    
    // Reuse submit logic or call API directly
    // For simplicity, we just log here, but in real app we'd PUT to backend
    console.log("Renewing policy:", updatedPolicy);
    alert("Policy Renewed! (Frontend simulation)");
  };

  const handleCancel = async (id) => {
    const reason = prompt("Please enter cancellation reason:");
    if (reason) {
       // In real app: PUT /api/policies/{id}/cancel with reason
       console.log(`Cancelling policy ${id} for reason: ${reason}`);
       alert("Policy Cancelled.");
    }
  };

  return (
    <div>
      <h2 className="mb-4">Policy Management Module</h2>

      {showForm ? (
        <div className="card mb-4 shadow-sm">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="card-title mb-0">{editingId ? 'Edit Policy' : 'Create Insurance Policy'}</h5>
            <button className="btn btn-secondary" onClick={() => { resetForm(); setShowForm(false); }}>Back to List</button>
          </div>
          <form onSubmit={handleSubmitPolicy} className="row g-3">
            <div className="col-md-4">
              <label className="form-label">Policy Number (Auto)</label>
              <input type="text" className="form-control" name="policyNumber" value={newPolicy.policyNumber} readOnly />
            </div>
            <div className="col-md-4">
              <label className="form-label">Customer</label>
              <select className="form-select" name="clientId" value={newPolicy.clientId} onChange={handleInputChange} required>
                <option value="">Select Customer</option>
                {clients.map(client => (
                  <option key={client.id} value={client.id}>{client.firstName} {client.lastName} (ID: {client.nationalId})</option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label">Insurance Type</label>
              <select className="form-select" name="type" value={newPolicy.type} onChange={handleInputChange}>
                <option value="Car">Car</option>
                <option value="Health">Health</option>
                <option value="Life">Life</option>
                <option value="Property">Property</option>
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label">Coverage Amount ($)</label>
              <input type="number" className="form-control" name="coverageAmount" value={newPolicy.coverageAmount} onChange={handleInputChange} placeholder="e.g. 10000" required />
            </div>
            <div className="col-md-3">
              <label className="form-label">Premium ($)</label>
              <input type="number" className="form-control" name="premium" value={newPolicy.premium} onChange={handleInputChange} placeholder="e.g. 50" required />
            </div>
            <div className="col-md-3">
              <label className="form-label">Frequency</label>
              <select className="form-select" name="paymentFrequency" value={newPolicy.paymentFrequency} onChange={handleInputChange}>
                <option value="Monthly">Monthly</option>
                <option value="Quarterly">Quarterly</option>
                <option value="Yearly">Yearly</option>
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label">Start Date</label>
              <input type="date" className="form-control" name="startDate" value={newPolicy.startDate} onChange={handleInputChange} required />
            </div>
            <div className="col-md-6">
              <label className="form-label">End Date</label>
              <input type="date" className="form-control" name="endDate" value={newPolicy.endDate} onChange={handleInputChange} required />
            </div>
            <div className="col-md-6">
              <label className="form-label">Status</label>
              <select className="form-select" name="status" value={newPolicy.status} onChange={handleInputChange}>
                <option value="Active">Active</option>
                <option value="Pending">Pending</option>
                <option value="Expired">Expired</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label">Risk Level</label>
              <select className="form-select" name="riskLevel" value={newPolicy.riskLevel} onChange={handleInputChange}>
                <option value="Low">Low (Standard)</option>
                <option value="Medium">Medium (+20%)</option>
                <option value="High">High (+50%)</option>
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label">Risk / Subject Details</label>
              <input type="text" className="form-control" name="riskDetails" value={newPolicy.riskDetails} onChange={handleInputChange} placeholder="e.g. Car Model, Property Address" />
            </div>
            <div className="col-12">
              <button type="submit" className="btn btn-success w-100">{editingId ? 'Update Policy' : 'Generate Policy'}</button>
            </div>
          </form>
        </div>
      </div>
      ) : (
        <>
          <button className="btn btn-primary mb-3" onClick={() => { resetForm(); setShowForm(true); }}>Add New Policy</button>
          <div className="table-responsive">
            <table className="table table-striped table-bordered table-hover w-100">
              <thead className="table-dark">
                <tr>
                  <th>Policy #</th>
                  <th>Type</th>
                  <th>Client</th>
                  <th>Coverage / Premium</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {policies.map(policy => (
                  <tr key={policy.id}>
                    <td><strong>{policy.policyNumber}</strong><br/><small className="text-muted">{policy.startDate} to {policy.endDate}</small></td>
                    <td>{policy.type}</td>
                    <td>{policy.client ? `${policy.client.firstName} ${policy.client.lastName}` : 'None'}</td>
                    <td>
                      Coverage: ${policy.coverageAmount}<br/>
                      Premium: ${policy.premium} ({policy.paymentFrequency || 'Monthly'})<br/>
                      <small className="text-muted">Risk: {policy.riskLevel || 'Low'}</small>
                    </td>
                    <td>
                      <span className={`badge ${policy.status === 'Active' ? 'bg-success' : policy.status === 'Expired' ? 'bg-danger' : 'bg-warning'}`}>
                        {policy.status || 'Pending'}
                      </span>
                    </td>
                    <td>
                      <button onClick={() => handleEditClick(policy)} className="btn btn-sm btn-warning me-2">Edit</button>
                      <button onClick={() => handleRenew(policy)} className="btn btn-sm btn-success me-2">Renew</button>
                      <button onClick={() => handleCancel(policy.id)} className="btn btn-sm btn-dark">Cancel</button>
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

export default PolicyList;