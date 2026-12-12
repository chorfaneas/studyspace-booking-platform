import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';

const Reservation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const searchData = location.state;

  const [availableSeats, setAvailableSeats] = useState([]);
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!searchData) {
      alert("Παρακαλώ ξεκινήστε την αναζήτηση από την αρχική σελίδα.");
      navigate('/');
      return;
    }

    fetch('http://localhost:3000/api/spaces')
      .then(res => res.json())
      .then(data => {
        let validSeats = [];

        data.forEach(space => {

          const isLocationMatch = !searchData.location || space.locationType === searchData.location;
          const isQuietMatch = searchData.quietSpace ? space.noiseLevel === "quiet" : true;

          if (isLocationMatch && isQuietMatch && space.Seats) {
            space.Seats.forEach(seat => {
              const capMatch = seat.capacity >= Number(searchData.guests || 1);

              const powerMatch = searchData.hasPower ? seat.hasPowerOutlet === true : true;

              const formSeatType = (searchData.seatType || "").trim();
              const typeMatch = (!formSeatType || formSeatType === "Όλα")
                ? true
                : seat.seatType.includes(formSeatType);

              if (capMatch && powerMatch && typeMatch) {
                validSeats.push({
                  ...seat,
                  spaceName: space.name,
                  spaceDescription: space.description,
                  spaceId: space.id
                });
              }
            });
          }
        });

        setAvailableSeats(validSeats);

        // Pre-select seat if we're editing an existing reservation
        if (searchData?.isEditing && searchData?.selectedSeatId) {
          const existing = validSeats.find(s => s.id === searchData.selectedSeatId);
          if (existing) setSelectedSeat(existing);
        }

        setLoading(false);
      })
      .catch(err => {
        console.error("Σφάλμα στο Fetch:", err);
        setLoading(false);
      });
  }, [searchData, navigate]);


  const handleConfirmBooking = async () => {
    if (!selectedSeat) return;

    const token = localStorage.getItem('token');
    if (!token) {
      alert("Πρέπει να συνδεθείτε για να κάνετε κράτηση.");
      navigate('/login', { state: searchData });
      return;
    }

    const isEditing = searchData?.isEditing;
    const url = isEditing
      ? `http://localhost:3000/api/reservations/${searchData.id}`
      : 'http://localhost:3000/api/reservations';
    const method = isEditing ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          seatId: selectedSeat.id,
          spaceId: selectedSeat.spaceId,
          reservationDate: searchData.date,
          startTime: `${searchData.arrival}:00`,
          endTime: `${searchData.departure}:00`,
          guests: Number(searchData.guests) || 1,
        })
      });

      if (response.ok) {
        alert(isEditing ? "Η κράτηση ενημερώθηκε επιτυχώς!" : "Η κράτηση ολοκληρώθηκε επιτυχώς!");
        navigate('/my-reservations');
      } else {
        const errorData = await response.json();
        alert(`Αποτυχία: ${errorData.error}`);
      }
    } catch (err) {
      alert("Υπήρξε σφάλμα κατά την επικοινωνία με τον server.");
    }
  };

  if (loading) return (
    <div className="container mt-5 text-center fw-bold">
      Αναζήτηση διαθέσιμων θέσεων...
    </div>
  );

  return (
    <div className="container my-5">
      {/* Search summary banner */}
      <div className="card bg-primary text-white p-4 mb-4 rounded-4 border-0 shadow">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h5 className="mb-1">Αναζήτηση: {searchData?.date}</h5>
            <span>
              {searchData?.arrival} - {searchData?.departure} | {searchData?.guests} Άτομα
            </span>
          </div>
          <Link to="/" className="btn btn-outline-light btn-sm">Αλλαγή Φίλτρων</Link>
        </div>
      </div>

      <div className="row">
        {/* Seat list */}
        <div className="col-md-8">
          <h4 className="fw-bold mb-4">Διαθέσιμες Επιλογές</h4>

          {availableSeats.length === 0 ? (
            <div className="alert alert-info shadow-sm">
              Δεν βρέθηκαν θέσεις που να ταιριάζουν στα κριτήριά σας.
            </div>
          ) : (
            <div className="row">
              {availableSeats.map(seat => (
                <div key={seat.id} className="col-md-6 mb-4">
                  <div
                    className={`card h-100 shadow-sm border-2 ${selectedSeat?.id === seat.id ? 'border-primary bg-light' : 'border-transparent'}`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setSelectedSeat(seat)}
                  >
                    <div className="card-body">
                      <h5 className="fw-bold text-primary mb-1">{seat.seatType}</h5>
                      <p className="small text-muted mb-3">📍 {seat.spaceName}</p>
                      <ul className="list-unstyled small mb-0">
                        <li>👥 Χωρητικότητα: {seat.capacity} άτομα</li>
                        <li>🔌 Πρίζα: {seat.hasPowerOutlet ? 'Ναι' : 'Όχι'}</li>
                      </ul>
                    </div>
                    <div className="card-footer bg-white border-0 text-center pb-3">
                      <button className={`btn w-100 ${selectedSeat?.id === seat.id ? 'btn-primary' : 'btn-outline-primary'}`}>
                        {selectedSeat?.id === seat.id ? '✓ Επιλέχθηκε' : 'Επιλογή'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Summary sidebar */}
        <div className="col-md-4">
          <div className="card p-4 shadow-sm border-0 sticky-top rounded-4 bg-light" style={{ top: '20px' }}>
            <h5 className="fw-bold mb-4 text-center">Σύνοψη</h5>
            <div className="mb-2 small text-muted">Ημερομηνία: <strong className="text-dark">{searchData?.date}</strong></div>
            <div className="mb-2 small text-muted">Ώρα: <strong className="text-dark">{searchData?.arrival} - {searchData?.departure}</strong></div>
            <div className="mb-3 small text-muted">Άτομα: <strong className="text-dark">{searchData?.guests}</strong></div>
            <hr />
            <div className="mb-3">
              <p className="mb-0 small text-muted">Επιλεγμένη θέση:</p>
              <p className="fw-bold text-dark">
                {selectedSeat ? `${selectedSeat.seatType} (${selectedSeat.spaceName})` : '—'}
              </p>
            </div>
            <button
              className="btn btn-success btn-lg w-100 fw-bold shadow-sm"
              disabled={!selectedSeat}
              onClick={handleConfirmBooking}
            >
              {searchData?.isEditing ? 'Αποθήκευση Αλλαγών' : 'Ολοκλήρωση Κράτησης'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reservation;