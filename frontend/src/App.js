import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';

// [ΝΕΑ ΠΡΟΣΘΗΚΗ - GOOGLE LOGIN]: Εισαγωγή του Google OAuth Provider
import { GoogleOAuthProvider } from '@react-oauth/google';

import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js'; // Needed for the Slider/Carousel

// Import our components
import Home from './pages/Home';
import Login from './pages/Login';
import Reservation from './pages/Reservation';
import Register from './pages/Register';
import MyReservations from './pages/MyReservations';
import AdminDashboard from './pages/AdminDashboard';

// The Google OAuth client ID comes from frontend/.env (REACT_APP_GOOGLE_CLIENT_ID); there is no default.
const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID;
if (!GOOGLE_CLIENT_ID) {
  throw new Error(
    'Missing REACT_APP_GOOGLE_CLIENT_ID. Copy frontend/.env.example to frontend/.env, set it to your ' +
    'Google Cloud OAuth client ID (the same value as GOOGLE_CLIENT_ID in backend/.env) and restart npm start.'
  );
}

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('token'));
  const [userRole, setUserRole] = useState(localStorage.getItem('role'));

  //We use this so the logout clears everything
  const handleLogout = () => {
    localStorage.clear();
    setIsLoggedIn(false);
    setUserRole(null);
    window.location.href = "/";
  };

  return (
    // [ΝΕΑ ΠΡΟΣΘΗΚΗ - GOOGLE LOGIN]: Τυλίγουμε την εφαρμογή με τον Provider και το Client ID σου
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <Router>
        <div className="content-wrapper">
          <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
            <div className="container">
              <Link className="navbar-brand" to="/">StudySpace</Link>
              <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                <span className="navbar-toggler-icon"></span>
              </button>
              <div className="collapse navbar-collapse" id="navbarNav">
                <ul className="navbar-nav ms-auto align-items-center">
                  <li className="nav-item"><Link className="nav-link" to="/">Home</Link></li>

                  {!isLoggedIn ? (
                    // CASE A: VISITOR (Not logged in)
                    <li className="nav-item">
                      <Link className="btn btn-primary ms-lg-3 rounded-pill px-4" to="/login">Login/Register</Link>
                    </li>
                  ) : (
                    // CASE B: LOGGED IN
                    <>
                      <li className="nav-item">
                        {userRole === 'admin' ? (
                          <Link className="nav-link fw-bold text-danger" to="/admin/all-reservations">Admin Dashboard</Link>
                        ) : (
                          <Link className="nav-link" to="/my-reservations">My Reservations</Link>
                        )}
                      </li>
                      <li className="nav-item">
                        <button onClick={handleLogout} className="btn btn-sm btn-outline-light ms-lg-3 rounded-pill">Logout</button>
                      </li>
                    </>
                  )}
                </ul>
              </div>
            </div>
          </nav>

          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login setIsLoggedIn={setIsLoggedIn} setUserRole={setUserRole} />} />
            <Route path="/reservation" element={<Reservation />} />
            <Route path="/register" element={<Register />} />
            <Route path="/my-reservations" element={<MyReservations />} />
            <Route path="/admin/all-reservations" element={<AdminDashboard />} />
          </Routes>
        </div>

        <footer className="bg-dark text-light py-5 mt-5">
          <div className="container text-center">
            <h5>StudySpace Co-working</h5>
            <p>Ο ιδανικός χώρος παραγωγικότητας στο κέντρο της πόλης.</p>
            <h5>Επικοινωνία</h5>
            <p>Email: <Link className="text-light" to="mailto:info@studyspace.gr">info@studyspace.gr</Link> | Τηλ: <Link className="text-light" to="tel:00302101234567">+30 210 1234567</Link></p>
            <p>Διεύθυνση: <Link className="text-light" to="https://maps.app.goo.gl/efSeBEj7YtrqanUx8">Βουλής 26, Σύνταγμα</Link></p>
          </div>
        </footer>
      </Router>
    </GoogleOAuthProvider>
  );
}

export default App;