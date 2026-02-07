import { useEffect, useState } from 'react';

function ClientList({ authHeader }) {
  const [clients, setClients] = useState([]);
  const [newClient, setNewClient] = useState({ 
    firstName: '', 
    lastName: '', 
    email: '', 
    phone: '',
    gender: '',
    dateOfBirth: '',
    address: '',
    nationalId: '',
    occupation: ''
  });
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    fetchClients();
  }, []); // The empty dependency array ensures this runs only once on mount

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
    setNewClient(prevState => ({ ...prevState, [name]: value }));
  };

  const resetForm = () => {
    setNewClient({ 
      firstName: '', 
      lastName: '', 
      email: '', 
      phone: '',
      gender: '',
      dateOfBirth: '',
      address: '',
      nationalId: '',
      occupation: ''
    });
    setEditingId(null);
  };

  const handleSubmitClient = async (e) => {
    e.preventDefault();
    const url = editingId 
      ? `http://localhost:8080/api/clients/${editingId}`
      : 'http://localhost:8080/api/clients';
    
    const method = editingId ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method: method,
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newClient),
      });
      if (response.ok) {
        resetForm(); // Reset form
        setShowForm(false); // Go back to list
        fetchClients(); // Refresh the list
      } else {
        console.error('Failed to create client');
      }
    } catch (error) {
      console.error('Error creating client:', error);
    }
  };

  const handleDeleteClient = async (id) => {
    try {
      const response = await fetch(`http://localhost:8080/api/clients/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': authHeader }
      });
      if (response.ok) {
        fetchClients();
      }
    } catch (error) {
      console.error('Error deleting client:', error);
    }
  };

  const handleEditClick = (client) => {
    setNewClient({ 
      firstName: client.firstName, 
      lastName: client.lastName, 
      email: client.email, 
      phone: client.phone,
      gender: client.gender || '',
      dateOfBirth: client.dateOfBirth || '',
      address: client.address || '',
      nationalId: client.nationalId || '',
      occupation: client.occupation || ''
    });
    setEditingId(client.id);
    setShowForm(true);
  };

  // Pagination logic
  const indexOfLastClient = currentPage * itemsPerPage;
  const indexOfFirstClient = indexOfLastClient - itemsPerPage;
  const currentClients = clients.slice(indexOfFirstClient, indexOfLastClient);
  const totalPages = Math.ceil(clients.length / itemsPerPage);

  return (
    <div>
      <h2 className="mb-4">Customer Management Module</h2>

      {showForm ? (
        <div className="card mb-4 shadow-sm">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="card-title mb-0">{editingId ? 'Edit Customer' : 'Register New Customer'}</h5>
            <button className="btn btn-secondary" onClick={() => { resetForm(); setShowForm(false); }}>Back to List</button>
          </div>
          <form onSubmit={handleSubmitClient} className="row g-3">
            <div className="col-md-6">
              <label className="form-label">First Name</label>
              <input type="text" className="form-control" name="firstName" value={newClient.firstName} onChange={handleInputChange} required />
            </div>
            <div className="col-md-6">
              <label className="form-label">Last Name</label>
              <input type="text" className="form-control" name="lastName" value={newClient.lastName} onChange={handleInputChange} required />
            </div>
            <div className="col-md-4">
              <label className="form-label">Gender</label>
              <select className="form-select" name="gender" value={newClient.gender} onChange={handleInputChange} required>
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label">Date of Birth</label>
              <input type="date" className="form-control" name="dateOfBirth" value={newClient.dateOfBirth} onChange={handleInputChange} required />
            </div>
            <div className="col-md-4">
              <label className="form-label">National ID / Passport</label>
              <input type="text" className="form-control" name="nationalId" value={newClient.nationalId} onChange={handleInputChange} required />
            </div>
            <div className="col-md-6">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" name="email" value={newClient.email} onChange={handleInputChange} required />
            </div>
            <div className="col-md-6">
              <label className="form-label">Phone Number</label>
              <input type="text" className="form-control" name="phone" value={newClient.phone} onChange={handleInputChange} required />
            </div>
            <div className="col-md-6">
              <label className="form-label">Occupation</label>
              <input type="text" className="form-control" name="occupation" value={newClient.occupation} onChange={handleInputChange} required />
            </div>
            <div className="col-md-6">
              <label className="form-label">Address</label>
              <input type="text" className="form-control" name="address" value={newClient.address} onChange={handleInputChange} required />
            </div>
            <div className="col-md-12">
              <label className="form-label">Upload ID / Passport Document</label>
              <input type="file" className="form-control" />
            </div>
            <div className="col-12">
              <button type="submit" className={`btn ${editingId ? 'btn-warning' : 'btn-primary'}`}>
                {editingId ? 'Update Customer' : 'Register Customer'}
              </button>
            </div>
          </form>
        </div>
      </div>
      ) : (
        <>
          <button className="btn btn-primary mb-3" onClick={() => { resetForm(); setShowForm(true); }}>Add New Customer</button>

          {clients.length === 0 ? (
            <div className="alert alert-info">No customers found.</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped table-bordered table-hover w-100">
                <thead className="table-dark">
                  <tr>
                    <th>Name</th>
                    <th>Details</th>
                    <th>Contact</th>
                    <th>Policies</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
              {currentClients.map(client => (
                    <tr key={client.id}>
                      <td><strong>{client.firstName} {client.lastName}</strong></td>
                      <td>
                        <small className="text-muted">
                          ID: {client.nationalId}<br/>
                          Gender: {client.gender}<br/>
                          DOB: {client.dateOfBirth}<br/>
                          Occ: {client.occupation}
                        </small>
                      </td>
                      <td>{client.email}<br/>{client.phone}<br/><small>{client.address}</small></td>
                      <td>{client.policies ? client.policies.length : 0}</td>
                      <td>
                        <button onClick={() => handleEditClick(client)} className="btn btn-sm btn-warning me-2">Edit</button>
                        <button onClick={() => handleDeleteClient(client.id)} className="btn btn-sm btn-danger">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

          {totalPages > 1 && (
            <nav>
              <ul className="pagination justify-content-center">
                <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                  <button className="page-link" onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}>Previous</button>
                </li>
                {Array.from({ length: totalPages }, (_, i) => (
                  <li key={i + 1} className={`page-item ${currentPage === i + 1 ? 'active' : ''}`}>
                    <button className="page-link" onClick={() => setCurrentPage(i + 1)}>{i + 1}</button>
                  </li>
                ))}
                <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                  <button className="page-link" onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}>Next</button>
                </li>
              </ul>
            </nav>
          )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default ClientList;