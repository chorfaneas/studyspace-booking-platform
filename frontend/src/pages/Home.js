import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import '../App.css';

import hero1 from '../images/study-space-hero-image-01.jpg';
import hero2 from '../images/study-space-indoor-space-a1.jpg';
import hero3 from '../images/study-space-outdoor-space-b1.jpg';
import indoorImg from '../images/study-space-indoor-space-a1.jpg';
import outdoorImg from '../images/study-space-outdoor-space-b1.jpg';

const Home = () => {
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const form = e.currentTarget;

    try {
      const formData = {
        date: form.querySelector('[name="date"]').value,
        arrival: form.querySelector('[name="arrival"]').value,
        departure: form.querySelector('[name="departure"]').value,
        seatType: form.querySelector('[name="seatType"]').value,
        guests: form.querySelector('[name="guests"]').value,
        // FIX: value is now directly "indoor"/"outdoor" — no translation needed in Reservation.js
        location: form.querySelector('[name="location"]').value,
        // FIX: variable names now match what Reservation.js reads
        quietSpace: form.querySelector('#qz')?.checked || false,
        hasPower: form.querySelector('#sa')?.checked || false,
        accessibility: form.querySelector('#ac')?.checked || false,
      };

      navigate('/reservation', { state: formData });
    } catch (error) {
      console.error("Missing field in form:", error);
    }
  };

  return (
    <div>
      {/* 1. HERO SLIDER */}
      <div id="mainSlider" className="carousel slide" data-bs-ride="carousel">
        <div className="carousel-inner">
          {[hero1, hero2, hero3].map((img, i) => (
            <div className={`carousel-item hero-slider-item ${i === 0 ? 'active' : ''}`} key={i}>
              <div className="position-absolute w-100 h-100 hero-overlay d-flex align-items-center justify-content-center text-center text-white p-5">
                <div>
                  <h1 className="display-1 fw-bold mb-3 text-uppercase">ΚΑΝΕ ΤΗ ΜΕΛΕΤΗ ΕΜΠΕΙΡΙΑ</h1>
                  <p className="lead mx-auto" style={{ maxWidth: '600px' }}>
                    Προσφέρουμε έναν σύγχρονο και μινιμαλιστικό χώρο co-working και co-studying,
                    σχεδιασμένο για παραγωγικότητα και συνεργασία.
                  </p>
                </div>
              </div>
              <img src={img} className="d-block w-100" alt="Space" />
            </div>
          ))}
        </div>
      </div>

      {/* 2. BOOKING FORM */}
      <section className="container" id="anazitisi">
        <form onSubmit={handleSearch} className="row g-4 bg-white p-5 shadow-sm overlap-form justify-content-center">
          <div className="col-md-2">
            <label className="text-muted small">Ημερομηνία</label>
            <input type="date" name="date" className="form-control" required />
          </div>
          <div className="col-md-2">
            <label className="text-muted small">Ώρα προσέλευσης</label>
            <input type="time" name="arrival" className="form-control" defaultValue="09:00" required />
          </div>
          <div className="col-md-2">
            <label className="text-muted small">Ώρα αποχώρησης</label>
            <input type="time" name="departure" className="form-control" defaultValue="10:00" required />
          </div>
          <div className="col-md-2">
            <label className="text-muted small">Τύπος καθίσματος</label>
            <select name="seatType" className="form-select">
              <option value="Όλα">Όλα τα καθίσματα</option>
              <option value="Γραφείο εργασίας">Γραφείο εργασίας</option>
              <option value="Καναπές">Καναπές</option>
              <option value="Τραπέζι Συνεδριάσεων">Τραπέζι Συνεδριάσεων</option>
              <option value="Τραπέζι Εξωτερικού">Τραπέζι Εξωτερικού</option>
              <option value="Σκαμπό">Σκαμπό</option>
              <option value="Τραπέζι">Τραπέζι (Απλό)</option>
            </select>
          </div>

          <div className="col-12 d-flex flex-wrap gap-4 justify-content-center text-muted small">
            <div className="col-md-1">
              <label className="text-muted small">Αριθμός ατόμων</label>
              <input type="number" name="guests" className="form-control" min="1" defaultValue="1" />
            </div>
            <div className="col-md-2">
              <label className="text-muted">Τοποθεσία</label>
              {/* FIX: values are now "indoor"/"outdoor" to match the DB ENUM directly */}
              <select name="location" className="form-select">
                <option value="">Όλοι οι χώροι</option>
                <option value="indoor">Εσωτερικός χώρος</option>
                <option value="outdoor">Εξωτερικός χώρος</option>
              </select>
            </div>
            <div className="form-check align-self-center">
              <input type="checkbox" className="form-check-input" id="qz" />
              <label className="form-check-label" htmlFor="qz">Χώρος με ησυχία</label>
            </div>
            <div className="form-check align-self-center">
              <input type="checkbox" className="form-check-input" id="sa" />
              <label className="form-check-label" htmlFor="sa">Διαθέσιμη πρίζα</label>
            </div>
            <div className="form-check align-self-center">
              <input type="checkbox" className="form-check-input" id="ac" />
              <label className="form-check-label" htmlFor="ac">Προσβασιμότητα</label>
            </div>
          </div>

          <div className="col-12 d-flex flex-wrap gap-4 justify-content-center">
            <div className="col-md-3 d-flex align-items-end">
              <button type="submit" className="btn btn-primary btn-lg w-100 text-uppercase fw-bold p-3">
                Αναζητηση
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* 3. OUR SPACES */}
      <section className="container text-center section-title">
        <h2 className="display-5 fw-bold mb-4">ΟΙ ΧΩΡΟΙ ΜΑΣ</h2>
        <p className="text-muted mx-auto" style={{ maxWidth: '700px' }}>
          Οι χώροι μας περιλαμβάνουν εσωτερικούς, εξωτερικούς και αίθουσες συναντήσεων,
          όλοι προσεκτικά διαμορφωμένοι ώστε να καλύπτουν διαφορετικές ανάγκες.
        </p>
      </section>

      <section className="container">
        <div className="row align-items-center spaces-item g-5">
          <div className="col-md-6">
            <img src={indoorImg} className="img-fluid w-100" alt="Indoor Space" />
          </div>
          <div className="col-md-6 ps-md-5">
            <h3 className="fw-bold mb-3">Indoor Space A1</h3>
            <p className="text-muted mb-4">
              Οι εσωτερικοί χώροι προσφέρουν ένα άνετο και προσεγμένο περιβάλλον,
              ιδανικό τόσο για συγκεντρωμένη εργασία όσο και για χαλαρή κοινωνικοποίηση.
            </p>
            <ul className="text-muted list-unstyled mb-4">
              <li>✓ Διαθέσιμες πρίζες</li>
              <li>✓ Προσβασιμότητα</li>
              <li>✓ Ήσυχη ζώνη</li>
            </ul>
            <Link to="#anazitisi" className="btn btn-primary px-5 py-2">Κράτηση</Link>
          </div>
        </div>

        <div className="row align-items-center spaces-item g-5 flex-md-row-reverse">
          <div className="col-md-6">
            <img src={outdoorImg} className="img-fluid w-100" alt="Outdoor Space" />
          </div>
          <div className="col-md-6 pe-md-5">
            <h3 className="fw-bold mb-3">Outdoor Space B1</h3>
            <p className="text-muted mb-4">
              Οι εξωτερικοί χώροι αποτελούν μια ανάσα φρεσκάδας, με πλούσιο πράσινο
              που ενισχύει τη δημιουργικότητα και την ηρεμία.
            </p>
            <ul className="text-muted list-unstyled mb-4">
              <li>✓ Προσβασιμότητα</li>
            </ul>
            <a href="#anazitisi" className="btn btn-primary px-5 py-2">Κράτηση</a>
          </div>
        </div>
      </section>

      {/* 4. CTA */}
      <section className="container text-center section-title">
        <h2 className="display-6 fw-bold mb-4">ΜΙΛΗΣΤΕ ΜΑΖΙ ΜΑΣ ΣΗΜΕΡΑ</h2>
        <p className="text-muted mx-auto mb-5" style={{ maxWidth: '600px' }}>
          Επικοινωνήστε μαζί μας οποιαδήποτε στιγμή χρειάζεστε βοήθεια ή έχετε απορίες.
          Ανυπομονούμε να σας ακούσουμε!
        </p>
        <a href="tel:+302101234567" className="btn btn-primary btn-lg px-5 py-3 fw-bold">
          +30 210 12 34 567
        </a>
      </section>
    </div>
  );
};

export default Home;