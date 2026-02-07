import { useEffect, useState } from 'react';

function PolicyList({ authHeader }) {
  const [policies, setPolicies] = useState([]);
  const [clients, setClients] = useState([]);
  const [newPolicy, setNewPolicy] = useState({
    policyNumber: '',
    type: 'Auto',
    coverageAmount: '',
    premium: '',
    startDate: '',
    endDate: '',
    clientId: ''
  });

  useEffect(() => {
    fetchPolicies();
    fetchClients();
  }, []);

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

  const handleSubmitPolicy = async (e) => {
    e.preventDefault();
    
    // Prepare the payload. We need to send the full client object or at least the ID nested correctly if the backend expects it.
    // Based on your entity, you have a `client` field. Usually, sending just the ID requires a specific DTO or backend handling.
    // For simplicity, let's construct the object as the backend likely expects a Client object with an ID.
    const payload = {
        ...newPolicy,
        client: newPolicy.clientId ? { id: newPolicy.clientId } : null
    };

    try {
      const response = await fetch('http://localhost:8080/api/policies', {
        method: 'POST',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        setNewPolicy({
            policyNumber: '',
            type: 'Auto',
            coverageAmount: '',
            premium: '',
            startDate: '',
            endDate: '',
            clientId: ''
        });
        fetchPolicies();
      } else {
        console.error('Failed to create policy');
      }
    } catch (error) {
      console.error('Error creating policy:', error);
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

  return (
    <div style={{ padding: '20px', marginTop: '20px', borderTop: '2px solid #ccc' }}>
      <h2>Policy List</h2>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {policies.map(policy => (
          <li key={policy.id} style={{ border: '1px solid #eee', padding: '10px', marginBottom: '5px', borderRadius: '4px', display: 'flex', justifyContent: 'space-between' }}>
            <span>
                <strong>{policy.policyNumber}</strong> ({policy.type}) - Coverage: {policy.coverageAmount} - Client: {policy.client ? policy.client.firstName + ' ' + policy.client.lastName : 'None'}
            </span>
            <button onClick={() => handleDeletePolicy(policy.id)} style={{ backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}>Delete</button>
          </li>
        ))}
      </ul>

      <h3>Add New Policy</h3>
      <form onSubmit={handleSubmitPolicy} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <input type="text" name="policyNumber" value={newPolicy.policyNumber} onChange={handleInputChange} placeholder="Policy Number" required style={{ padding: '8px' }} />
        <select name="type" value={newPolicy.type} onChange={handleInputChange} style={{ padding: '8px' }}>
            <option value="Auto">Auto</option>
            <option value="Home">Home</option>
            <option value="Health">Health</option>
        </select>
        <input type="number" name="coverageAmount" value={newPolicy.coverageAmount} onChange={handleInputChange} placeholder="Coverage Amount" required style={{ padding: '8px' }} />
        <input type="number" name="premium" value={newPolicy.premium} onChange={handleInputChange} placeholder="Premium" required style={{ padding: '8px' }} />
        <input type="date" name="startDate" value={newPolicy.startDate} onChange={handleInputChange} required style={{ padding: '8px' }} />
        <input type="date" name="endDate" value={newPolicy.endDate} onChange={handleInputChange} required style={{ padding: '8px' }} />
        
        <select name="clientId" value={newPolicy.clientId} onChange={handleInputChange} required style={{ padding: '8px' }}>
            <option value="">Select Client</option>
            {clients.map(client => (
                <option key={client.id} value={client.id}>{client.firstName} {client.lastName}</option>
            ))}
        </select>

        <button type="submit" style={{ padding: '8px 15px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Add Policy</button>
      </form>
    </div>
  );
}

export default PolicyList;