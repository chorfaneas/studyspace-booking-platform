import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

// [ΝΕΑ ΠΡΟΣΘΗΚΗ - GOOGLE LOGIN]: Εισαγωγή του επίσημου κουμπιού
import { GoogleLogin } from '@react-oauth/google';

const Login = ({ setIsLoggedIn, setUserRole }) => {
  const [email, setEmail] = useState('admin@coworking.gr'); //default, we'll erase it later
  const [password, setPassword] = useState('123456');
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:3000/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        const token = data.token;
        const role = data.user.role;


        localStorage.setItem('token', token);
        localStorage.setItem('role', role);

        setIsLoggedIn(true);
        setUserRole(role);

        // If the User is an Admin
        if (role === 'admin') {
          navigate('/admin/all-reservations');
        }
        // If the User is a Customer who JUST searched on the Home page
        else if (location.state && location.state.date) {
          navigate('/reservation', { state: location.state });
        }
        // If the User logged in directly from the menu
        else {
          navigate('/my-reservations');
        }
      } else {
        alert(data.error || "Login failed");
      }
    } catch (err) {
      console.error("Login error:", err);
    }
  };

  return (
    <div className="container my-5">
      <div className="row justify-content-center">
        <div className="col-md-4 card p-4 shadow">
          <h3 className="text-center mb-4">Sign In</h3>
          <form onSubmit={handleLogin}>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="mb-3">
              <label className="form-label">Password</label>
              <input type="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-primary w-100">Login</button>
          </form>
          <p className="mt-3 text-center text-muted">Don't have an account? <button className="btn btn-link p-0" type="button" onClick={() => navigate('/register')}>Register here</button></p>

          {/* ========================================================================= */}
          {/* [ΝΕΑ ΠΡΟΣΘΗΚΗ - GOOGLE LOGIN]: Γραμμή διαχωρισμού και το Κουμπί της Google */}
          {/* ========================================================================= */}
          <div className="text-center my-3">
            <hr />
            <span className="text-muted small">Ή συνδεθείτε με</span>
          </div>

          <div className="d-flex justify-content-center">
            <GoogleLogin
              onSuccess={async (credentialResponse) => {
                try {
                  // Στέλνουμε το κλειδί στο νέο endpoint του backend μας
                  const res = await fetch('http://localhost:3000/api/users/google-login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ token: credentialResponse.credential }),
                  });

                  const data = await res.json();
                  if (res.ok) {
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('role', data.user.role);
                    setIsLoggedIn(true);
                    setUserRole(data.user.role);
                    navigate('/my-reservations');
                  } else {
                    alert("Αποτυχία σύνδεσης μέσω Google.");
                  }
                } catch (err) {
                  console.error("Google Auth Error:", err);
                }
              }}
              onError={() => console.log('Login Failed')}
            />
          </div>
          {/* ========================================================================= */}

        </div>
      </div>
    </div>
  );
};

export default Login;