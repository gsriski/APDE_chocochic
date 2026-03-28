/**
 * components/BewerbungDetail.jsx – Bewerbungsdetailansicht (Zentrales Formular 3)
 * 
 * Einzelansicht einer Bewerbung mit:
 * - Anzeige aller Felder des Datenobjekts «Bewerbung»
 * - Status-Aenderung durch HR-Sachbearbeiter (PUT-Operation)
 * - Loeschen der Bewerbung (DELETE-Operation)
 * - Zurueck-Navigation zur Liste
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { holeBewerbung, aktualisiereBewerbung, loescheBewerbung, holeStelle } from '../services/apiService';

const BewerbungDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bewerbung, setBewerbung] = useState(null);
  const [stelleTitel, setStelleTitel] = useState('');
  const [neuerStatus, setNeuerStatus] = useState('');
  const [laedt, setLaedt] = useState(true);
  const [speichert, setSpeichert] = useState(false);
  const [fehler, setFehler] = useState('');
  const [erfolg, setErfolg] = useState('');

  // Bewerbung und zugehoerige Stelle laden
  useEffect(() => {
    const ladeDaten = async () => {
      try {
        const daten = await holeBewerbung(id);
        setBewerbung(daten);
        setNeuerStatus(daten.status);

        // Stellentitel laden
        try {
          const stelle = await holeStelle(daten.stelleId);
          setStelleTitel(stelle.titel);
        } catch {
          setStelleTitel(daten.stelleId); // Fallback auf ID
        }
      } catch (err) {
        setFehler(err.message);
      } finally {
        setLaedt(false);
      }
    };
    ladeDaten();
  }, [id]);

  // Status aktualisieren (PUT-Operation, nur bearerAuth)
  const handleStatusAendern = async () => {
    setSpeichert(true);
    setFehler('');
    setErfolg('');

    try {
      const aktualisiert = await aktualisiereBewerbung(id, { status: neuerStatus });
      setBewerbung(aktualisiert);
      setErfolg(`Status erfolgreich auf "${statusLabel(neuerStatus)}" geändert`);
    } catch (err) {
      setFehler(err.message);
    } finally {
      setSpeichert(false);
    }
  };

  // Bewerbung loeschen (DELETE-Operation, nur bearerAuth)
  const handleLoeschen = async () => {
    if (!window.confirm('Bewerbung unwiderruflich löschen?')) return;

    try {
      await loescheBewerbung(id);
      navigate('/bewerbungen');
    } catch (err) {
      setFehler(err.message);
    }
  };

  if (laedt) {
    return <div className="text-center mt-5"><div className="spinner-border" /></div>;
  }

  if (!bewerbung) {
    return <div className="alert alert-danger">Bewerbung nicht gefunden</div>;
  }

  return (
    <div>
      {/* Header mit Zurueck-Button */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Bewerbung: {bewerbung.vorname} {bewerbung.nachname}</h2>
        <button className="btn btn-outline-secondary" onClick={() => navigate('/bewerbungen')}>
          ← Zurück zur Liste
        </button>
      </div>

      {fehler && <div className="alert alert-danger">{fehler}</div>}
      {erfolg && <div className="alert alert-success">{erfolg}</div>}

      <div className="row">
        {/* Linke Spalte: Bewerbungsdaten */}
        <div className="col-md-8">
          <div className="card mb-4">
            <div className="card-header"><strong>Persönliche Daten</strong></div>
            <div className="card-body">
              <div className="row mb-2">
                <div className="col-sm-4 text-muted">Vorname</div>
                <div className="col-sm-8">{bewerbung.vorname}</div>
              </div>
              <div className="row mb-2">
                <div className="col-sm-4 text-muted">Nachname</div>
                <div className="col-sm-8">{bewerbung.nachname}</div>
              </div>
              <div className="row mb-2">
                <div className="col-sm-4 text-muted">E-Mail</div>
                <div className="col-sm-8">
                  <a href={`mailto:${bewerbung.email}`}>{bewerbung.email}</a>
                </div>
              </div>
              <div className="row mb-2">
                <div className="col-sm-4 text-muted">Telefon</div>
                <div className="col-sm-8">{bewerbung.telefon || '–'}</div>
              </div>
              <div className="row mb-2">
                <div className="col-sm-4 text-muted">LinkedIn</div>
                <div className="col-sm-8">
                  {bewerbung.linkedinProfilUrl ? (
                    <a href={bewerbung.linkedinProfilUrl} target="_blank" rel="noreferrer">
                      Profil öffnen
                    </a>
                  ) : '–'}
                </div>
              </div>
              <div className="row mb-2">
                <div className="col-sm-4 text-muted">Stelle</div>
                <div className="col-sm-8">{stelleTitel}</div>
              </div>
            </div>
          </div>

          {/* Motivationsschreiben */}
          <div className="card mb-4">
            <div className="card-header"><strong>Motivationsschreiben</strong></div>
            <div className="card-body">
              <p>{bewerbung.motivationsschreiben || 'Kein Motivationsschreiben vorhanden.'}</p>
            </div>
          </div>
        </div>

        {/* Rechte Spalte: Status und Aktionen */}
        <div className="col-md-4">
          {/* Aktueller Status */}
          <div className="card mb-4">
            <div className="card-header"><strong>Status</strong></div>
            <div className="card-body">
              <span className={`badge bg-${statusFarbe(bewerbung.status)} fs-6 mb-3`}>
                {statusLabel(bewerbung.status)}
              </span>

              {/* Status aendern */}
              <div className="mt-2">
                <label className="form-label text-muted">Status ändern:</label>
                <select
                  className="form-select mb-2"
                  value={neuerStatus}
                  onChange={(e) => setNeuerStatus(e.target.value)}
                >
                  <option value="eingegangen">Eingegangen</option>
                  <option value="in_pruefung">In Prüfung</option>
                  <option value="eingeladen">Eingeladen</option>
                  <option value="abgelehnt">Abgelehnt</option>
                  <option value="angenommen">Angenommen</option>
                </select>
                <button
                  className="btn btn-dark w-100"
                  onClick={handleStatusAendern}
                  disabled={speichert || neuerStatus === bewerbung.status}
                >
                  {speichert ? 'Wird gespeichert...' : 'Status aktualisieren'}
                </button>
              </div>
            </div>
          </div>

          {/* Metadaten */}
          <div className="card mb-4">
            <div className="card-header"><strong>Metadaten</strong></div>
            <div className="card-body">
              <small className="text-muted d-block mb-1">
                Erstellt: {new Date(bewerbung.erstelltAm).toLocaleString('de-CH')}
              </small>
              <small className="text-muted d-block">
                Aktualisiert: {new Date(bewerbung.aktualisiertAm).toLocaleString('de-CH')}
              </small>
            </div>
          </div>

          {/* Loeschen */}
          <button className="btn btn-outline-danger w-100" onClick={handleLoeschen}>
            Bewerbung löschen
          </button>
        </div>
      </div>
    </div>
  );
};

const statusFarbe = (s) => ({ eingegangen: 'primary', in_pruefung: 'warning', eingeladen: 'info', abgelehnt: 'danger', angenommen: 'success' }[s] || 'secondary');
const statusLabel = (s) => ({ eingegangen: 'Eingegangen', in_pruefung: 'In Prüfung', eingeladen: 'Eingeladen', abgelehnt: 'Abgelehnt', angenommen: 'Angenommen' }[s] || s);

export default BewerbungDetail;
