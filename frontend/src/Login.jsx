import { useState } from 'react';

function Login({ onLogin }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Create Basic Auth header
    const authHeader = 'Basic ' + btoa(username + ':' + password);

    try {
      // We try to fetch the test endpoint to verify credentials
      const response = await fetch('http://localhost:8080/api/clients', {
        method: 'GET',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        onLogin(username, password);
        setError('');
      } else {
        setError('Login failed. Please check your credentials.');
      }
    } catch (err) {
      console.error("Login Error:", err);
      setError('Network Error: ' + err.message + '. Ensure Backend is running on port 8080.');
    }
  };

  return (
    <div className="position-fixed top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center">
      <h1 className="text-center mb-4 fw-bold" style={{ color: '#6F4E37' }}>INSURANCE MANAGEMENT SYSTEM</h1>
      <div className="card shadow-lg" style={{ maxWidth: '400px', width: '100%' }}>
        <div className="card-body p-5">
          <h2 className="text-center mb-4">Login</h2>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Username</label>
              <input
                type="text"
                className="form-control"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary w-100">Sign In</button>
          </form>
          {error && <div className="alert alert-danger mt-3 text-center">{error}</div>}
        </div>
      </div>
    </div>
  );
}

export default Login;