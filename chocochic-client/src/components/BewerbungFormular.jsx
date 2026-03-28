/**
 * components/BewerbungFormular.jsx – Bewerbungsformular (Zentrales Formular 4)
 * 
 * Formular zum Erstellen einer neuen Bewerbung.
 * Die Felder entsprechen dem Schema «BewerbungCreate» aus der
 * OpenAPI-Spezifikation (Pflichtfelder: stelleId, vorname, nachname, email).
 * 
 * Sendet die Daten als POST-Request an die REST-API.
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { erstelleBewerbung, holeStellen } from '../services/apiService';

const BewerbungFormular = () => {
  const navigate = useNavigate();
  const [fehler, setFehler] = useState('');
  const [laedt, setLaedt] = useState(false);
  const [stellen, setStellen] = useState([]);

  // Formular-State fuer alle Felder gemaess BewerbungCreate-Schema
  const [formular, setFormular] = useState({
    stelleId: '',
    vorname: '',
    nachname: '',
    email: '',
    telefon: '',
    lebenslaufUrl: '',
    motivationsschreiben: '',
    linkedinProfilUrl: ''
  });

  // Generischer Change-Handler fuer alle Formularfelder
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormular(prev => ({ ...prev, [name]: value }));
  };

  // Offene Stellen laden fuer das Dropdown
  useEffect(() => {
    const ladeStellen = async () => {
      try {
        const daten = await holeStellen('offen');
        setStellen(daten);
      } catch (err) {
        console.error('Stellen konnten nicht geladen werden:', err.message);
      }
    };
    ladeStellen();
  }, []);

  // Formular absenden
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFehler('');
    setLaedt(true);

    try {
      // Leere optionale Felder entfernen, bevor sie gesendet werden
      const daten = {};
      for (const [key, value] of Object.entries(formular)) {
        if (value.trim()) {
          daten[key] = value.trim();
        }
      }

      const bewerbung = await erstelleBewerbung(daten);
      navigate(`/bewerbung/${bewerbung.id}`); // Zur Detailansicht weiterleiten
    } catch (err) {
      setFehler(err.message);
    } finally {
      setLaedt(false);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Neue Bewerbung erfassen</h2>
        <button className="btn btn-outline-secondary" onClick={() => navigate('/bewerbungen')}>
          ← Zurück
        </button>
      </div>

      {fehler && <div className="alert alert-danger">{fehler}</div>}

      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit}>

            {/* Stellenzuordnung */}
            <h5 className="mb-3">Stellenzuordnung</h5>
            <div className="mb-4">
              <label htmlFor="stelleId" className="form-label">
                Stelle <span className="text-danger">*</span>
              </label>
              <select
                className="form-select"
                id="stelleId"
                name="stelleId"
                value={formular.stelleId}
                onChange={handleChange}
                required
              >
                <option value="">Bitte Stelle auswählen...</option>
                {stellen.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.titel} – {s.abteilung}, {s.standort} ({s.pensum || 'k.A.'})
                  </option>
                ))}
              </select>
              {stellen.length === 0 && (
                <small className="text-warning">
                  Keine offenen Stellen vorhanden – bitte zuerst eine Stelle unter «Stellen» erstellen.
                </small>
              )}
            </div>

            {/* Persoenliche Daten */}
            <h5 className="mb-3">Persönliche Daten</h5>
            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label htmlFor="vorname" className="form-label">
                  Vorname <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="vorname"
                  name="vorname"
                  value={formular.vorname}
                  onChange={handleChange}
                  placeholder="Anna"
                  required
                  maxLength={100}
                />
              </div>
              <div className="col-md-6">
                <label htmlFor="nachname" className="form-label">
                  Nachname <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="nachname"
                  name="nachname"
                  value={formular.nachname}
                  onChange={handleChange}
                  placeholder="Mueller"
                  required
                  maxLength={100}
                />
              </div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label htmlFor="email" className="form-label">
                  E-Mail <span className="text-danger">*</span>
                </label>
                <input
                  type="email"
                  className="form-control"
                  id="email"
                  name="email"
                  value={formular.email}
                  onChange={handleChange}
                  placeholder="anna.mueller@beispiel.ch"
                  required
                />
              </div>
              <div className="col-md-6">
                <label htmlFor="telefon" className="form-label">Telefon</label>
                <input
                  type="tel"
                  className="form-control"
                  id="telefon"
                  name="telefon"
                  value={formular.telefon}
                  onChange={handleChange}
                  placeholder="+41 79 123 45 67"
                />
              </div>
            </div>

            {/* Links */}
            <h5 className="mb-3 mt-4">Unterlagen und Profile</h5>
            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label htmlFor="lebenslaufUrl" className="form-label">Lebenslauf-URL</label>
                <input
                  type="url"
                  className="form-control"
                  id="lebenslaufUrl"
                  name="lebenslaufUrl"
                  value={formular.lebenslaufUrl}
                  onChange={handleChange}
                  placeholder="https://beispiel.ch/lebenslauf.pdf"
                />
              </div>
              <div className="col-md-6">
                <label htmlFor="linkedinProfilUrl" className="form-label">LinkedIn-Profil</label>
                <input
                  type="url"
                  className="form-control"
                  id="linkedinProfilUrl"
                  name="linkedinProfilUrl"
                  value={formular.linkedinProfilUrl}
                  onChange={handleChange}
                  placeholder="https://linkedin.com/in/annamueller"
                />
              </div>
            </div>

            {/* Motivationsschreiben */}
            <div className="mb-4">
              <label htmlFor="motivationsschreiben" className="form-label">
                Motivationsschreiben
              </label>
              <textarea
                className="form-control"
                id="motivationsschreiben"
                name="motivationsschreiben"
                rows="5"
                value={formular.motivationsschreiben}
                onChange={handleChange}
                placeholder="Warum moechten Sie bei der ChocoChic AG arbeiten?"
              />
            </div>

            {/* Submit */}
            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-dark" disabled={laedt}>
                {laedt ? 'Wird gespeichert...' : 'Bewerbung einreichen'}
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => navigate('/bewerbungen')}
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

export default BewerbungFormular;
