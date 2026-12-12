import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', mobile: '', password: ''
  });
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:3000/api/users/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        alert("Registration successful! Please login.");
        navigate('/login');
      } else {
        const errorData = await response.json();
        alert("Registration failed: " + errorData.message);
      }
    } catch (err) {
      console.error("Registration error:", err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="container my-5">
      <div className="row justify-content-center">
        <div className="col-md-6 card p-4 shadow-sm border-0">
          <h3 className="text-center mb-4">Create Account</h3>
          <form onSubmit={handleRegister}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="small text-muted">Name</label>
                <input type="text" name="firstName" className="form-control" onChange={handleChange} required />
              </div>
              <div className="col-md-6">
                <label className="small text-muted">Surname</label>
                <input type="text" name="lastName" className="form-control" onChange={handleChange} required />
              </div>
              <div className="col-12">
                <label className="small text-muted">Email</label>
                <input type="email" name="email" className="form-control" onChange={handleChange} required />
              </div>
              <div className="col-12">
                <label className="small text-muted">Mobile Telephone</label>
                <input type="number" name="mobile" className="form-control" onChange={handleChange} required />
              </div>
              <div className="col-12">
                <label className="small text-muted">Password</label>
                <input type="password" name="password" className="form-control" onChange={handleChange} required />
              </div>
              <div className="col-12">
                <label className="small text-muted">Security Question: What was your first pet's name?</label>
                <input type="text" name="securityAnswer" className="form-control" onChange={handleChange} placeholder="Answer for recovery" required />
              </div>
            </div>
            <button type="submit" className="btn btn-primary w-100 mt-4 py-2">Register</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;