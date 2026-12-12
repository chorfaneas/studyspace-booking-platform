import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const MyReservations = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMyReservations();
  }, []);

  const fetchMyReservations = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/api/reservations/user', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (Array.isArray(data)) {
        setReservations(data);
      } else if (data && Array.isArray(data.reservations)) {
        setReservations(data.reservations);
      }
    } catch (err) {
      console.error("Error fetching reservations:", err);
    } finally {
      setLoading(false);
    }
  };

  // --- THE MISSING FUNCTION ---
  const handleEdit = (reservation) => {
    // We package the existing data to send it back to the booking form
    const editData = {
      id: reservation.id,
      date: reservation.reservationDate,
      arrival: reservation.startTime.substring(0, 5),
      departure: reservation.endTime.substring(0, 5),
      guests: reservation.guests,
      spaceType: reservation.Seat?.Space?.name,
      isEditing: true,
      selectedSeatId: reservation.seatId
    };

    // Navigate to home or reservation page with the "suitcase" of data
    navigate('/reservation', { state: editData });
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Θέλετε σίγουρα να ακυρώσετε την κράτηση;")) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:3000/api/reservations/${id}/cancel`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        fetchMyReservations(); // Refresh list
      }
    } catch (err) {
      alert("Σφάλμα κατά την ακύρωση.");
    }
  };

  if (loading) return <div className="container mt-5">Φόρτωση...</div>;

  return (
    <div className="container my-5">
      <h2 className="fw-bold mb-4">Οι Κρατήσεις μου</h2>
      <div className="table-responsive shadow-sm rounded">
        <table className="table table-hover align-middle bg-white mb-0">
          <thead className="bg-light">
            <tr>
              <th>Χώρος / Θέση</th>
              <th>Ημερομηνία</th>
              <th>Ώρα</th>
              <th>Άτομα</th>
              <th>Κατάσταση</th>
              <th className="text-end">Ενέργειες</th>
            </tr>
          </thead>
          <tbody>
            {reservations.map((res) => (
              <tr key={res.id}>
                <td>
                  <span className="fw-bold">{res.Seat?.Space?.name}</span>
                  <div className="small text-muted">Θέση: {res.seatId}</div>
                </td>
                <td>{res.reservationDate}</td>
                <td>{res.startTime?.substring(0, 5)} - {res.endTime?.substring(0, 5)}</td>
                <td>{res.guests}</td>
                <td>
                  <span className={`badge ${res.status === 'active' ? 'bg-success' : 'bg-danger'}`}>
                    {res.status === 'active' ? 'Ενεργή' : 'Ακυρώθηκε'}
                  </span>
                </td>
                <td className="text-end">
                  {res.status === 'active' && (
                    <>
                      <button className="btn btn-sm btn-warning me-2" onClick={() => handleEdit(res)}>
                        Επεξεργασία
                      </button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleCancel(res.id)}>
                        Ακύρωση
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MyReservations;