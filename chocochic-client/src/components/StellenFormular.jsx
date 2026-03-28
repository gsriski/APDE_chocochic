/**
 * components/StellenFormular.jsx – Stelleninserat erstellen
 * 
 * Formular zum Erstellen einer neuen Stelle mit:
 * - Titel, Abteilung, Standort, Pensum
 * - Stellenbeschreibung
 * - Status (offen / entwurf)
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { erstelleStelle } from '../services/apiService';

const StellenFormular = () => {
  const navigate = useNavigate();
  const [fehler, setFehler] = useState('');
  const [laedt, setLaedt] = useState(false);

  const [formular, setFormular] = useState({
    titel: '',
    abteilung: '',
    standort: 'Bern (Hauptsitz)',
    pensum: '100%',
    beschreibung: '',
    status: 'offen'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormular(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFehler('');
    setLaedt(true);

    try {
      await erstelleStelle(formular);
      navigate('/stellen');
    } catch (err) {
      setFehler(err.message);
    } finally {
      setLaedt(false);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Neues Stelleninserat</h2>
        <button className="btn btn-outline-secondary" onClick={() => navigate('/stellen')}>
          ← Zurück
        </button>
      </div>

      {fehler && <div className="alert alert-danger">{fehler}</div>}

      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit}>

            {/* Stelleninformationen */}
            <h5 className="mb-3">Stelleninformationen</h5>
            <div className="mb-3">
              <label htmlFor="titel" className="form-label">
                Stellentitel <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                id="titel"
                name="titel"
                value={formular.titel}
                onChange={handleChange}
                placeholder="z.B. Chocolatier/in, HR-Assistent/in"
                required
                maxLength={200}
              />
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-4">
                <label htmlFor="abteilung" className="form-label">
                  Abteilung <span className="text-danger">*</span>
                </label>
                <select
                  className="form-select"
                  id="abteilung"
                  name="abteilung"
                  value={formular.abteilung}
                  onChange={handleChange}
                  required
                >
                  <option value="">Bitte wählen...</option>
                  <option value="Produktion">Produktion</option>
                  <option value="Verkauf B2C">Verkauf B2C</option>
                  <option value="Verkauf B2B">Verkauf B2B</option>
                  <option value="HR">HR</option>
                  <option value="IT">IT</option>
                  <option value="Finanzen">Finanzen</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Logistik">Logistik</option>
                  <option value="QM">Qualitätsmanagement</option>
                </select>
              </div>
              <div className="col-md-4">
                <label htmlFor="standort" className="form-label">Standort</label>
                <select
                  className="form-select"
                  id="standort"
                  name="standort"
                  value={formular.standort}
                  onChange={handleChange}
                >
                  <option value="Bern (Hauptsitz)">Bern (Hauptsitz)</option>
                  <option value="Interlaken (Produktion)">Interlaken (Produktion)</option>
                  <option value="Zürich (Store)">Zürich (Store)</option>
                  <option value="Nancy (Frankreich)">Nancy (Frankreich)</option>
                </select>
              </div>
              <div className="col-md-4">
                <label htmlFor="pensum" className="form-label">Pensum</label>
                <select
                  className="form-select"
                  id="pensum"
                  name="pensum"
                  value={formular.pensum}
                  onChange={handleChange}
                >
                  <option value="100%">100%</option>
                  <option value="80-100%">80–100%</option>
                  <option value="60-80%">60–80%</option>
                  <option value="40-60%">40–60%</option>
                  <option value="nach Vereinbarung">Nach Vereinbarung</option>
                </select>
              </div>
            </div>

            {/* Beschreibung */}
            <div className="mb-3">
              <label htmlFor="beschreibung" className="form-label">
                Stellenbeschreibung <span className="text-danger">*</span>
              </label>
              <textarea
                className="form-control"
                id="beschreibung"
                name="beschreibung"
                rows="6"
                value={formular.beschreibung}
                onChange={handleChange}
                placeholder="Aufgaben, Anforderungen und was wir bieten..."
                required
              />
            </div>

            {/* Status */}
            <div className="mb-4">
              <label className="form-label">Status</label>
              <div className="d-flex gap-3">
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="status"
                    id="statusOffen"
                    value="offen"
                    checked={formular.status === 'offen'}
                    onChange={handleChange}
                  />
                  <label className="form-check-label" htmlFor="statusOffen">
                    Offen (sofort veröffentlichen)
                  </label>
                </div>
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="status"
                    id="statusEntwurf"
                    value="entwurf"
                    checked={formular.status === 'entwurf'}
                    onChange={handleChange}
                  />
                  <label className="form-check-label" htmlFor="statusEntwurf">
                    Entwurf (noch nicht veröffentlichen)
                  </label>
                </div>
              </div>
            </div>

            {/* Submit */}
            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-dark" disabled={laedt}>
                {laedt ? 'Wird gespeichert...' : 'Stelle veröffentlichen'}
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => navigate('/stellen')}
              >
                Abbrechen
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

export default StellenFormular;
