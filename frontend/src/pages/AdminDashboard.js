import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [spaces, setSpaces] = useState([]);
  const [reservations, setReservations] = useState([]);

  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  // 1. ΑΚΡΙΒΗΣ ΣΥΓΧΡΟΝΙΣΜΟΣ ΜΕ ΤΟ ΜΟΝΤΕΛΟ ΣΟΥ
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    locationType: 'Εσωτερικός χώρος',
    noiseLevel: 'Medium', // Από το μοντέλο
    capacity: 1,          // Από το μοντέλο
    isAvailable: true     // Από το μοντέλο (αντί για isAccessible)
  });

  useEffect(() => {
    const role = localStorage.getItem('role');
    if (role !== 'admin') {
      alert("Access Denied! Μόνο διαχειριστές έχουν πρόσβαση.");
      navigate('/');
    } else {
      fetchSpaces();
      fetchAllReservations();
    }
  }, [navigate]);

  const fetchSpaces = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/spaces');
      const data = await res.json();
      setSpaces(data);
    } catch (err) {
      console.error("Σφάλμα φόρτωσης χώρων:", err);
    }
  };

  const fetchAllReservations = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:3000/api/reservations/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setReservations(data.reservations || []);
      }
    } catch (err) {
      console.error("Σφάλμα:", err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      // Σιγουρευόμαστε ότι το capacity πηγαίνει σαν Αριθμός
      [name]: type === 'checkbox' ? checked : (name === 'capacity' ? Number(value) : value)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const url = isEditing
      ? `http://localhost:3000/api/spaces/${editId}`
      : 'http://localhost:3000/api/spaces';
    const method = isEditing ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        alert(isEditing ? "Ο χώρος ενημερώθηκε!" : "Ο χώρος προστέθηκε!");
        setFormData({ name: '', description: '', locationType: 'Εσωτερικός χώρος', noiseLevel: 'Medium', capacity: 1, isAvailable: true });
        setIsEditing(false);
        fetchSpaces();
      } else {
        const data = await res.json();
        alert("Σφάλμα: " + data.error);
      }
    } catch (err) {
      alert("Αποτυχία επικοινωνίας με τον server.");
    }
  };

  const handleEdit = (space) => {
    setIsEditing(true);
    setEditId(space.id);
    setFormData({
      name: space.name,
      description: space.description,
      locationType: space.locationType || 'Εσωτερικός χώρος',
      noiseLevel: space.noiseLevel || 'Medium',
      capacity: space.capacity || 1,
      isAvailable: space.isAvailable !== undefined ? space.isAvailable : true
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Είστε σίγουροι ότι θέλετε να διαγράψετε αυτόν τον χώρο;")) return;

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:3000/api/spaces/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        fetchSpaces();
      } else {
        const data = await res.json();
        alert("Σφάλμα Server: " + data.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="container my-5">
      <h2 className="fw-bold mb-4 text-danger">⚙️ Πίνακας Ελέγχου Διαχειριστή</h2>

      <div className="row g-5">
        {/* Η ΦΟΡΜΑ */}
        <div className="col-md-4">
          <div className="card shadow-sm border-0 p-4 rounded-4 bg-light">
            <h5 className="fw-bold mb-4">{isEditing ? 'Επεξεργασία Χώρου' : 'Νέος Χώρος'}</h5>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small text-muted">Όνομα Χώρου</label>
                <input type="text" name="name" className="form-control" value={formData.name} onChange={handleInputChange} required />
              </div>
              <div className="mb-3">
                <label className="form-label small text-muted">Περιγραφή</label>
                <textarea name="description" className="form-control" rows="3" value={formData.description} onChange={handleInputChange}></textarea>
              </div>
              <div className="row mb-3">
                <div className="col-6">
                  <label className="form-label small text-muted">Τύπος</label>
                  <select name="locationType" className="form-select" value={formData.locationType} onChange={handleInputChange}>
                    <option value="Εσωτερικός χώρος">Εσωτερικός χώρος</option>
                    <option value="Αυλή">Αυλή</option>
                    <option value="Ταράτσα">Ταράτσα</option>
                  </select>
                </div>
                <div className="col-6">
                  <label className="form-label small text-muted">Επίπεδο Θορύβου</label>
                  <select name="noiseLevel" className="form-select" value={formData.noiseLevel} onChange={handleInputChange}>
                    <option value="Low">Χαμηλό (Low)</option>
                    <option value="Medium">Μεσαίο (Medium)</option>
                    <option value="High">Υψηλό (High)</option>
                  </select>
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label small text-muted">Χωρητικότητα (Άτομα)</label>
                <input type="number" name="capacity" className="form-control" min="1" value={formData.capacity} onChange={handleInputChange} required />
              </div>
              <div className="form-check mb-4">
                {/* Άλλαξε σε isAvailable */}
                <input type="checkbox" name="isAvailable" className="form-check-input" id="avail" checked={formData.isAvailable} onChange={handleInputChange} />
                <label className="form-check-label small text-muted" htmlFor="avail">Είναι Διαθέσιμο;</label>
              </div>
              <button type="submit" className={`btn w-100 fw-bold ${isEditing ? 'btn-warning' : 'btn-success'}`}>
                {isEditing ? 'Αποθήκευση Αλλαγών' : 'Προσθήκη Χώρου'}
              </button>
              {isEditing && (
                <button type="button" className="btn btn-link w-100 mt-2 text-muted" onClick={() => { setIsEditing(false); setFormData({ name: '', description: '', locationType: 'Εσωτερικός χώρος', noiseLevel: 'Medium', capacity: 1, isAvailable: true }); }}>
                  Ακύρωση
                </button>
              )}
            </form>
          </div>
        </div>

        {/* Ο ΠΙΝΑΚΑΣ */}
        <div className="col-md-8">
          <div className="card shadow-sm border-0 p-4 rounded-4">
            <h5 className="fw-bold mb-4">Λίστα Χώρων</h5>
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Όνομα Χώρου</th>
                    <th>Χωρητικότητα</th> {/* Προστέθηκε για να το βλέπεις! */}
                    <th>Κατάσταση</th>
                    <th className="text-end">Ενέργειες</th>
                  </tr>
                </thead>
                <tbody>
                  {spaces.map(space => (
                    <tr key={space.id}>
                      <td className="text-muted fw-bold">#{space.id}</td>
                      <td className="fw-bold">{space.name}</td>
                      <td>{space.capacity} Άτομα</td> {/* Εμφανίζεται η χωρητικότητα */}
                      <td>
                        {space.isAvailable
                          ? <span className="badge bg-success rounded-pill">Διαθέσιμο</span>
                          : <span className="badge bg-secondary rounded-pill">Κλειστό</span>
                        }
                      </td>
                      <td className="text-end">
                        <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleEdit(space)}>Edit</button>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(space.id)}>Delete</button>
                      </td >
                    </tr>
                  ))}
                  {spaces.length === 0 && <tr><td colSpan="5" className="text-center text-muted py-4">Δεν βρέθηκαν χώροι.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;