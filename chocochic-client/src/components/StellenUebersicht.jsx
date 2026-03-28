/**
 * components/StellenUebersicht.jsx – Stellenverwaltung
 * 
 * Zeigt alle ausgeschriebenen Stellen der ChocoChic AG an.
 * Fuer jede Stelle wird angezeigt:
 * - Stellentitel, Abteilung, Standort, Pensum
 * - Anzahl eingegangener Bewerbungen
 * - Erstellungsdatum
 * - Status (offen, geschlossen, entwurf)
 * 
 * Ermoeglicht das Erstellen neuer Stellen direkt auf der Seite.
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { holeStellen, erstelleStelle, loescheStelle, aktualisiereStelle } from '../services/apiService';

const StellenUebersicht = () => {
  const [stellen, setStellen] = useState([]);
  const [laedt, setLaedt] = useState(true);
  const [fehler, setFehler] = useState('');
  const [zeigeFormular, setZeigeFormular] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const navigate = useNavigate();

  // Formular fuer neue Stelle
  const [formular, setFormular] = useState({
    titel: '',
    abteilung: '',
    standort: '',
    beschreibung: '',
    pensum: '',
    status: 'offen'
  });

  // Stellen vom Server laden
  const ladeDaten = async () => {
    setLaedt(true);
    try {
      const daten = await holeStellen(statusFilter);
      setStellen(daten);
    } catch (err) {
      setFehler(err.message);
    } finally {
      setLaedt(false);
    }
  };

  useEffect(() => {
    ladeDaten();
  }, [statusFilter]);

  // Formular-Handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormular(prev => ({ ...prev, [name]: value }));
  };

  // Neue Stelle erstellen
  const handleErstellen = async (e) => {
    e.preventDefault();
    setFehler('');
    try {
      const daten = {};
      for (const [key, value] of Object.entries(formular)) {
        if (value.trim()) daten[key] = value.trim();
      }
      await erstelleStelle(daten);
      setFormular({ titel: '', abteilung: '', standort: '', beschreibung: '', pensum: '', status: 'offen' });
      setZeigeFormular(false);
      ladeDaten();
    } catch (err) {
      setFehler(err.message);
    }
  };

  // Stelle loeschen
  const handleLoeschen = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm('Stelle wirklich löschen?')) return;
    try {
      await loescheStelle(id);
      setStellen(prev => prev.filter(s => s.id !== id));
    } catch (err) {
      setFehler(err.message);
    }
  };

  // Status einer Stelle aendern (offen/geschlossen)
  const handleStatusToggle = async (e, stelle) => {
    e.stopPropagation();
    const neuerStatus = stelle.status === 'offen' ? 'geschlossen' : 'offen';
    try {
      await aktualisiereStelle(stelle.id, { status: neuerStatus });
      ladeDaten();
    } catch (err) {
      setFehler(err.message);
    }
  };

  // Kennzahlen
  const offeneStellen = stellen.filter(s => s.status === 'offen').length;
  const totalBewerbungen = stellen.reduce((sum, s) => sum + (s.anzahlBewerbungen || 0), 0);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Stellenausschreibungen</h2>
        <button
          className="btn btn-dark"
          onClick={() => setZeigeFormular(!zeigeFormular)}
        >
          {zeigeFormular ? '× Abbrechen' : '+ Neue Stelle'}
        </button>
      </div>

      {fehler && <div className="alert alert-danger">{fehler}</div>}

      {/* Kennzahlen */}
      <div className="row g-3 mb-4">
        <div className="col-md-3 col-6">
          <div className="card text-center">
            <div className="card-body">
              <h3>{stellen.length}</h3>
              <small className="text-muted">Total Stellen</small>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-6">
          <div className="card text-center border-success">
            <div className="card-body">
              <h3 className="text-success">{offeneStellen}</h3>
              <small className="text-muted">Offen</small>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-6">
          <div className="card text-center border-primary">
            <div className="card-body">
              <h3 className="text-primary">{totalBewerbungen}</h3>
              <small className="text-muted">Bewerbungen total</small>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-6">
          <div className="card text-center">
            <div className="card-body">
              <h3>{stellen.length > 0 ? Math.round(totalBewerbungen / stellen.length) : 0}</h3>
              <small className="text-muted">Ø pro Stelle</small>
            </div>
          </div>
        </div>
      </div>

      {/* Formular fuer neue Stelle (einklappbar) */}
      {zeigeFormular && (
        <div className="card mb-4">
          <div className="card-header"><strong>Neue Stelle erstellen</strong></div>
          <div className="card-body">
            <form onSubmit={handleErstellen}>
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label">Stellentitel <span className="text-danger">*</span></label>
                  <input
                    type="text" className="form-control" name="titel"
                    value={formular.titel} onChange={handleChange}
                    placeholder="z.B. Chocolatier/in 80-100%" required
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label">Abteilung <span className="text-danger">*</span></label>
                  <select className="form-select" name="abteilung" value={formular.abteilung} onChange={handleChange} required>
                    <option value="">Bitte wählen...</option>
                    <option value="Produktion">Produktion</option>
                    <option value="Verkauf B2C">Verkauf B2C</option>
                    <option value="Verkauf B2B">Verkauf B2B</option>
                    <option value="HR">HR</option>
                    <option value="IT">IT</option>
                    <option value="Finanzen">Finanzen</option>
                    <option value="Marketing">Marketing</option>
                    <option value="QM">Qualitätsmanagement</option>
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label">Pensum</label>
                  <input
                    type="text" className="form-control" name="pensum"
                    value={formular.pensum} onChange={handleChange}
                    placeholder="z.B. 80-100%"
                  />
                </div>
              </div>
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label">Standort <span className="text-danger">*</span></label>
                  <select className="form-select" name="standort" value={formular.standort} onChange={handleChange} required>
                    <option value="">Bitte wählen...</option>
                    <option value="Interlaken (Hauptsitz)">Interlaken (Hauptsitz)</option>
                    <option value="Nancy (Frankreich)">Nancy (Frankreich)</option>
                    <option value="Zürich (Store)">Zürich (Store)</option>
                    <option value="Bern (Store)">Bern (Store)</option>
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Beschreibung</label>
                  <textarea
                    className="form-control" name="beschreibung" rows="2"
                    value={formular.beschreibung} onChange={handleChange}
                    placeholder="Kurzbeschreibung der Stelle..."
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-dark">Stelle erstellen</button>
            </form>
          </div>
        </div>
      )}

      {/* Filter */}
      <div className="row mb-3">
        <div className="col-md-4">
          <select
            className="form-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">Alle Status</option>
            <option value="offen">Offen</option>
            <option value="geschlossen">Geschlossen</option>
            <option value="entwurf">Entwurf</option>
          </select>
        </div>
      </div>

      {/* Stellentabelle */}
      {laedt ? (
        <div className="text-center mt-5"><div className="spinner-border" /></div>
      ) : (
        <div className="card">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th>Stellentitel</th>
                  <th>Abteilung</th>
                  <th>Standort</th>
                  <th>Pensum</th>
                  <th>Bewerbungen</th>
                  <th>Erstellt am</th>
                  <th>Status</th>
                  <th>Aktionen</th>
                </tr>
              </thead>
              <tbody>
                {stellen.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center text-muted py-4">
                      Noch keine Stellen vorhanden
                    </td>
                  </tr>
                ) : (
                  stellen.map(s => (
                    <tr key={s.id}>
                      <td className="fw-bold">{s.titel}</td>
                      <td>{s.abteilung}</td>
                      <td>{s.standort}</td>
                      <td>{s.pensum || '–'}</td>
                      <td>
                        <span className={`badge ${s.anzahlBewerbungen > 0 ? 'bg-primary' : 'bg-secondary'}`}>
                          {s.anzahlBewerbungen}
                        </span>
                      </td>
                      <td>{new Date(s.erstelltAm).toLocaleDateString('de-CH')}</td>
                      <td>
                        <span className={`badge bg-${s.status === 'offen' ? 'success' : s.status === 'geschlossen' ? 'secondary' : 'warning'}`}>
                          {s.status === 'offen' ? 'Offen' : s.status === 'geschlossen' ? 'Geschlossen' : 'Entwurf'}
                        </span>
                      </td>
                      <td>
                        <div className="btn-group btn-group-sm">
                          <button
                            className={`btn btn-outline-${s.status === 'offen' ? 'secondary' : 'success'}`}
                            onClick={(e) => handleStatusToggle(e, s)}
                            title={s.status === 'offen' ? 'Schliessen' : 'Wieder öffnen'}
                          >
                            {s.status === 'offen' ? 'Schliessen' : 'Öffnen'}
                          </button>
                          <button
                            className="btn btn-outline-danger"
                            onClick={(e) => handleLoeschen(e, s.id)}
                          >
                            Löschen
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default StellenUebersicht;
