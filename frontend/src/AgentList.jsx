import { useEffect, useState } from 'react';

function AgentList({ authHeader }) {
  const [agents, setAgents] = useState([]);
  const [newAgent, setNewAgent] = useState({ name: '', email: '', phone: '', commissionRate: '' });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/agents', {
        headers: { 'Authorization': authHeader }
      });
      if (response.ok) {
        setAgents(await response.json());
      }
    } catch (error) {
      console.error('Error fetching agents:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewAgent(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:8080/api/agents', {
        method: 'POST',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newAgent)
      });
      if (response.ok) {
        setNewAgent({ name: '', email: '', phone: '', commissionRate: '' });
        setShowForm(false);
        fetchAgents();
      }
    } catch (error) {
      console.error('Error creating agent:', error);
    }
  };

  return (
    <div>
      <h2 className="mb-4">Agent & Staff Management</h2>
      
      {showForm ? (
        <div className="card mb-4 shadow-sm">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="card-title mb-0">Register New Agent</h5>
              <button className="btn btn-secondary" onClick={() => setShowForm(false)}>Back to List</button>
            </div>
            <form onSubmit={handleSubmit} className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Full Name</label>
                <input type="text" className="form-control" name="name" value={newAgent.name} onChange={handleInputChange} required />
              </div>
              <div className="col-md-6">
                <label className="form-label">Email</label>
                <input type="email" className="form-control" name="email" value={newAgent.email} onChange={handleInputChange} required />
              </div>
              <div className="col-md-6">
                <label className="form-label">Phone</label>
                <input type="text" className="form-control" name="phone" value={newAgent.phone} onChange={handleInputChange} required />
              </div>
              <div className="col-md-6">
                <label className="form-label">Commission Rate (%)</label>
                <input type="number" className="form-control" name="commissionRate" value={newAgent.commissionRate} onChange={handleInputChange} placeholder="e.g. 10" required />
              </div>
              <div className="col-12">
                <button type="submit" className="btn btn-primary w-100">Register Agent</button>
              </div>
            </form>
          </div>
        </div>
      ) : (
        <>
          <button className="btn btn-primary mb-3" onClick={() => setShowForm(true)}>Add New Agent</button>
          <div className="table-responsive">
            <table className="table table-striped table-bordered table-hover w-100">
              <thead className="table-dark">
                <tr>
                  <th>Name</th>
                  <th>Contact</th>
                  <th>Commission</th>
                  <th>Performance</th>
                </tr>
              </thead>
              <tbody>
                {agents.map(agent => (
                  <tr key={agent.id || Math.random()}>
                    <td>{agent.name}</td>
                    <td>{agent.email}<br/>{agent.phone}</td>
                    <td>{agent.commissionRate}%</td>
                    <td><span className="badge bg-info">View Report</span></td>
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

export default AgentList;