/**
 * components/StellenListe.jsx – Stellenuebersicht
 * 
 * Zeigt alle ausgeschriebenen Stellen mit:
 * - Anzahl Bewerbungen pro Stelle
 * - Erstellungsdatum
 * - Status (offen / geschlossen / entwurf)
 * - Filter nach Status
 * - Navigation zur Erstellung neuer Stellen
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { holeStellen, loescheStelle, aktualisiereStelle } from '../services/apiService';

const StellenListe = () => {
  const [stellen, setStellen] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [laedt, setLaedt] = useState(true);
  const [fehler, setFehler] = useState('');
  const navigate = useNavigate();

  // Stellen laden
  useEffect(() => {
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
    ladeDaten();
  }, [statusFilter]);

  // Stellenstatus aendern (offen/geschlossen)
  const handleStatusWechsel = async (id, neuerStatus) => {
    try {
      const aktualisiert = await aktualisiereStelle(id, { status: neuerStatus });
      setStellen(prev => prev.map(s => s.id === id ? aktualisiert : s));
    } catch (err) {
      setFehler(err.message);
    }
  };

  // Stelle loeschen
  const handleLoeschen = async (id) => {
    if (!window.confirm('Stelle wirklich löschen?')) return;
    try {
      await loescheStelle(id);
      setStellen(prev => prev.filter(s => s.id !== id));
    } catch (err) {
      setFehler(err.message);
    }
  };

  // Kennzahlen
  const totalOffen = stellen.filter(s => s.status === 'offen').length;
  const totalBewerbungen = stellen.reduce((sum, s) => sum + s.anzahlBewerbungen, 0);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Stelleninserate</h2>
        <button className="btn btn-dark" onClick={() => navigate('/stelle/neu')}>
          + Neue Stelle
        </button>
      </div>

      {fehler && <div className="alert alert-danger">{fehler}</div>}

      {/* Kennzahlen */}
      <div className="row g-3 mb-4">
        <div className="col-md-3 col-6">
          <div className="card text-center">
            <div className="card-body py-2">
              <h4 className="mb-0">{stellen.length}</h4>
              <small className="text-muted">Total Stellen</small>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-6">
          <div className="card text-center border-success">
            <div className="card-body py-2">
              <h4 className="mb-0 text-success">{totalOffen}</h4>
              <small className="text-muted">Offen</small>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-6">
          <div className="card text-center border-primary">
            <div className="card-body py-2">
              <h4 className="mb-0 text-primary">{totalBewerbungen}</h4>
              <small className="text-muted">Bewerbungen total</small>
            </div>
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="row mb-4">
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
                  <th className="text-center">Bewerbungen</th>
                  <th>Status</th>
                  <th>Erstellt am</th>
                  <th>Aktionen</th>
                </tr>
              </thead>
              <tbody>
                {stellen.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center text-muted py-4">
                      Keine Stellen vorhanden
                    </td>
                  </tr>
                ) : (
                  stellen.map(s => (
                    <tr key={s.id}>
                      <td className="fw-bold">{s.titel}</td>
                      <td>{s.abteilung}</td>
                      <td>{s.standort}</td>
                      <td>{s.pensum}</td>
                      <td className="text-center">
                        <span className={`badge rounded-pill ${s.anzahlBewerbungen > 0 ? 'bg-primary' : 'bg-secondary'}`}>
                          {s.anzahlBewerbungen}
                        </span>
                      </td>
                      <td>
                        <span className={`badge bg-${stellenStatusFarbe(s.status)}`}>
                          {stellenStatusLabel(s.status)}
                        </span>
                      </td>
                      <td>{new Date(s.erstelltAm).toLocaleDateString('de-CH')}</td>
                      <td>
                        <div className="btn-group btn-group-sm">
                          {s.status === 'offen' ? (
                            <button
                              className="btn btn-outline-warning"
                              onClick={() => handleStatusWechsel(s.id, 'geschlossen')}
                              title="Stelle schliessen"
                            >
                              Schliessen
                            </button>
                          ) : (
                            <button
                              className="btn btn-outline-success"
                              onClick={() => handleStatusWechsel(s.id, 'offen')}
                              title="Stelle wieder oeffnen"
                            >
                              Öffnen
                            </button>
                          )}
                          <button
                            className="btn btn-outline-danger"
                            onClick={() => handleLoeschen(s.id)}
                            title="Stelle loeschen"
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

const stellenStatusFarbe = (s) => ({ offen: 'success', geschlossen: 'secondary', entwurf: 'warning' }[s] || 'secondary');
const stellenStatusLabel = (s) => ({ offen: 'Offen', geschlossen: 'Geschlossen', entwurf: 'Entwurf' }[s] || s);

export default StellenListe;
