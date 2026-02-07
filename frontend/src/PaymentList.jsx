import { useEffect, useState } from 'react';

function PaymentList({ authHeader }) {
  const [payments, setPayments] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [newPayment, setNewPayment] = useState({
    policyId: '',
    paymentDate: '',
    amount: '',
    penalty: '0',
    method: 'Credit Card'
  });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchPayments();
    fetchPolicies();
  }, []);

  const fetchPayments = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/payments', {
        headers: { 'Authorization': authHeader }
      });
      if (response.ok) {
        const data = await response.json();
        setPayments(data);
      }
    } catch (error) {
      console.error('Error fetching payments:', error);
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
    setNewPayment(prevState => ({ ...prevState, [name]: value }));
  };

  const handleSubmitPayment = async (e) => {
    e.preventDefault();
    const payload = {
        ...newPayment,
        policy: newPayment.policyId ? { id: newPayment.policyId } : null
    };

    try {
      const response = await fetch('http://localhost:8080/api/payments', {
        method: 'POST',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        setNewPayment({ policyId: '', paymentDate: '', amount: '', penalty: '0', method: 'Credit Card' });
        setShowForm(false);
        fetchPayments();
      }
    } catch (error) {
      console.error('Error saving payment:', error);
    }
  };

  return (
    <div>
      <h2 className="mb-4">Premium Payments</h2>
      {showForm ? (
        <div className="card mb-4 shadow-sm">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center mb-3">
               <h5 className="card-title mb-0">Record Payment</h5>
               <button className="btn btn-secondary" onClick={() => setShowForm(false)}>Back to List</button>
            </div>
            <form onSubmit={handleSubmitPayment} className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Policy</label>
                <select className="form-select" name="policyId" value={newPayment.policyId} onChange={handleInputChange} required>
                  <option value="">Select Policy</option>
                  {policies.map(policy => (
                    <option key={policy.id} value={policy.id}>{policy.policyNumber} ({policy.type})</option>
                  ))}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label">Payment Date</label>
                <input type="date" className="form-control" name="paymentDate" value={newPayment.paymentDate} onChange={handleInputChange} required />
              </div>
              <div className="col-md-4">
                <label className="form-label">Amount ($)</label>
                <input type="number" className="form-control" name="amount" value={newPayment.amount} onChange={handleInputChange} required />
              </div>
              <div className="col-md-4">
                <label className="form-label">Penalty ($)</label>
                <input type="number" className="form-control" name="penalty" value={newPayment.penalty} onChange={handleInputChange} />
              </div>
              <div className="col-md-4">
                <label className="form-label">Method</label>
                <select className="form-select" name="method" value={newPayment.method} onChange={handleInputChange}>
                  <option value="Credit Card">Credit Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cash">Cash</option>
                </select>
              </div>
              <div className="col-12">
                <button type="submit" className="btn btn-success w-100">Record Payment</button>
              </div>
            </form>
          </div>
        </div>
      ) : (
        <>
          <button className="btn btn-success mb-3" onClick={() => setShowForm(true)}>Record New Payment</button>
          <div className="table-responsive">
            <table className="table table-striped table-bordered table-hover w-100">
              <thead className="table-dark">
                <tr>
                  <th>ID</th>
                  <th>Policy</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Penalty</th>
                  <th>Method</th>
                </tr>
              </thead>
              <tbody>
                {payments.map(payment => (
                  <tr key={payment.id}>
                    <td>{payment.id}</td>
                    <td>{payment.policy ? payment.policy.policyNumber : 'N/A'}</td>
                    <td>{payment.paymentDate}</td>
                    <td>${payment.amount}</td>
                    <td><span className="text-danger">${payment.penalty}</span></td>
                    <td>{payment.method}</td>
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
export default PaymentList;