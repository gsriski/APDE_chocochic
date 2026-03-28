/**
 * components/BewerbungListe.jsx – Bewerbungsuebersicht (Zentrales Formular 2)
 * 
 * Tabellenansicht aller Bewerbungen mit:
 * - Filterung nach Status (gemaess enum in der OpenAPI-Spec)
 * - Suchfunktion nach Name
 * - Klick auf Zeile oeffnet Detailansicht
 * - Loeschen-Funktion (nur fuer HR-Sachbearbeiter)
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { holeBewerbungen, loescheBewerbung, holeStellen } from '../services/apiService';

const BewerbungListe = () => {
  const [bewerbungen, setBewerbungen] = useState([]);
  const [stellen, setStellen] = useState({});
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [suchbegriff, setSuchbegriff] = useState('');
  const [laedt, setLaedt] = useState(true);
  const [fehler, setFehler] = useState('');
  const navigate = useNavigate();

  // Bewerbungen und Stellen laden
  useEffect(() => {
    const ladeDaten = async () => {
      setLaedt(true);
      try {
        // Stellen laden und als Lookup-Map speichern (ID → Titel)
        const stellenDaten = await holeStellen();
        const stellenMap = {};
        stellenDaten.forEach(s => { stellenMap[s.id] = s.titel; });
        setStellen(stellenMap);

        const daten = await holeBewerbungen(statusFilter, 100, 0);
        setBewerbungen(daten.bewerbungen);
        setTotal(daten.total);
      } catch (err) {
        setFehler(err.message);
      } finally {
        setLaedt(false);
      }
    };
    ladeDaten();
  }, [statusFilter]);

  // Clientseitige Suche nach Name
  const gefiltert = bewerbungen.filter(b => {
    const name = `${b.vorname} ${b.nachname}`.toLowerCase();
    return name.includes(suchbegriff.toLowerCase());
  });

  // Bewerbung loeschen mit Bestaetigung
  const handleLoeschen = async (e, id) => {
    e.stopPropagation(); // Verhindert Navigation zur Detailseite
    if (!window.confirm('Bewerbung wirklich löschen?')) return;

    try {
      await loescheBewerbung(id);
      setBewerbungen(prev => prev.filter(b => b.id !== id));
      setTotal(prev => prev - 1);
    } catch (err) {
      setFehler(err.message);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Bewerbungen</h2>
      </div>

      {fehler && <div className="alert alert-danger">{fehler}</div>}

      {/* Filter und Suche */}
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <select
            className="form-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">Alle Status</option>
            <option value="eingegangen">Eingegangen</option>
            <option value="in_pruefung">In Prüfung</option>
            <option value="eingeladen">Eingeladen</option>
            <option value="abgelehnt">Abgelehnt</option>
            <option value="angenommen">Angenommen</option>
          </select>
        </div>
        <div className="col-md-4">
          <input
            type="text"
            className="form-control"
            placeholder="Nach Name suchen..."
            value={suchbegriff}
            onChange={(e) => setSuchbegriff(e.target.value)}
          />
        </div>
        <div className="col-md-4 text-end">
          <span className="text-muted mt-2 d-inline-block">
            {gefiltert.length} von {total} Bewerbungen
          </span>
        </div>
      </div>

      {/* Bewerbungstabelle */}
      {laedt ? (
        <div className="text-center mt-5"><div className="spinner-border" /></div>
      ) : (
        <div className="card">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th>Vorname</th>
                  <th>Nachname</th>
                  <th>E-Mail</th>
                  <th>Stelle</th>
                  <th>Status</th>
                  <th>Datum</th>
                  <th>Aktionen</th>
                </tr>
              </thead>
              <tbody>
                {gefiltert.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center text-muted py-4">
                      Keine Bewerbungen gefunden
                    </td>
                  </tr>
                ) : (
                  gefiltert.map(b => (
                    <tr
                      key={b.id}
                      style={{ cursor: 'pointer' }}
                      onClick={() => navigate(`/bewerbung/${b.id}`)}
                    >
                      <td>{b.vorname}</td>
                      <td>{b.nachname}</td>
                      <td>{b.email}</td>
                      <td>{stellen[b.stelleId] || b.stelleId}</td>
                      <td>
                        <span className={`badge bg-${statusFarbe(b.status)}`}>
                          {statusLabel(b.status)}
                        </span>
                      </td>
                      <td>{new Date(b.erstelltAm).toLocaleDateString('de-CH')}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={(e) => handleLoeschen(e, b.id)}
                          title="Bewerbung löschen"
                        >
                          Löschen
                        </button>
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

const statusFarbe = (s) => ({ eingegangen: 'primary', in_pruefung: 'warning', eingeladen: 'info', abgelehnt: 'danger', angenommen: 'success' }[s] || 'secondary');
const statusLabel = (s) => ({ eingegangen: 'Eingegangen', in_pruefung: 'In Prüfung', eingeladen: 'Eingeladen', abgelehnt: 'Abgelehnt', angenommen: 'Angenommen' }[s] || s);

export default BewerbungListe;
