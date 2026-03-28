/**
 * components/Gespraechsplanung.jsx – Gespraechsplanung (Zentrales Formular 5)
 * 
 * Kalenderansicht fuer die Planung von Bewerbungsgespraechen.
 * Zeigt eingeladene Bewerber an und ermoeglicht die Terminvergabe.
 * 
 * Hinweis: In diesem Prototyp werden die Termine clientseitig verwaltet,
 * da der Server nur das Datenobjekt «Bewerbung» implementiert.
 * In der finalen Version wuerde ein eigener Gespraechs-Endpunkt
 * auf dem Server ergaenzt werden.
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { holeBewerbungen } from '../services/apiService';

const Gespraechsplanung = () => {
  const [eingeladene, setEingeladene] = useState([]);
  const [termine, setTermine] = useState([]);
  const [laedt, setLaedt] = useState(true);
  const [fehler, setFehler] = useState('');
  const navigate = useNavigate();

  // Formular-State fuer neuen Termin
  const [neuerTermin, setNeuerTermin] = useState({
    bewerbungId: '',
    datum: '',
    zeit: '',
    raum: '',
    interviewer: '',
    notizen: ''
  });

  // Eingeladene Bewerber vom Server laden (Status = eingeladen)
  useEffect(() => {
    const ladeDaten = async () => {
      try {
        const daten = await holeBewerbungen('eingeladen', 50, 0);
        setEingeladene(daten.bewerbungen);
      } catch (err) {
        setFehler(err.message);
      } finally {
        setLaedt(false);
      }
    };
    ladeDaten();
  }, []);

  // Change-Handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setNeuerTermin(prev => ({ ...prev, [name]: value }));
  };

  // Termin hinzufuegen (clientseitig im Prototyp)
  const handleTerminErstellen = (e) => {
    e.preventDefault();

    const bewerber = eingeladene.find(b => b.id === neuerTermin.bewerbungId);
    if (!bewerber) return;

    const termin = {
      id: Date.now().toString(),
      bewerber: `${bewerber.vorname} ${bewerber.nachname}`,
      bewerbungId: neuerTermin.bewerbungId,
      datum: neuerTermin.datum,
      zeit: neuerTermin.zeit,
      raum: neuerTermin.raum || 'Besprechungsraum 1',
      interviewer: neuerTermin.interviewer || 'HR Administrator',
      notizen: neuerTermin.notizen
    };

    setTermine(prev => [...prev, termin]);
    setNeuerTermin({
      bewerbungId: '',
      datum: '',
      zeit: '',
      raum: '',
      interviewer: '',
      notizen: ''
    });
  };

  // Termin loeschen
  const handleTerminLoeschen = (id) => {
    setTermine(prev => prev.filter(t => t.id !== id));
  };

  if (laedt) {
    return <div className="text-center mt-5"><div className="spinner-border" /></div>;
  }

  return (
    <div>
      <h2 className="mb-4">Gesprächsplanung</h2>

      {fehler && <div className="alert alert-danger">{fehler}</div>}

      <div className="row">
        {/* Linke Spalte: Neuen Termin erstellen */}
        <div className="col-md-5">
          <div className="card mb-4">
            <div className="card-header"><strong>Neues Gespräch planen</strong></div>
            <div className="card-body">
              {eingeladene.length === 0 ? (
                <p className="text-muted">
                  Keine eingeladenen Bewerber vorhanden.
                  Setzen Sie zuerst den Status einer Bewerbung auf «Eingeladen».
                </p>
              ) : (
                <form onSubmit={handleTerminErstellen}>
                  <div className="mb-3">
                    <label className="form-label">Bewerber/in</label>
                    <select
                      className="form-select"
                      name="bewerbungId"
                      value={neuerTermin.bewerbungId}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Bitte wählen...</option>
                      {eingeladene.map(b => (
                        <option key={b.id} value={b.id}>
                          {b.vorname} {b.nachname} ({b.email})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-7">
                      <label className="form-label">Datum</label>
                      <input
                        type="date"
                        className="form-control"
                        name="datum"
                        value={neuerTermin.datum}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="col-5">
                      <label className="form-label">Zeit</label>
                      <input
                        type="time"
                        className="form-control"
                        name="zeit"
                        value={neuerTermin.zeit}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Raum</label>
                    <select
                      className="form-select"
                      name="raum"
                      value={neuerTermin.raum}
                      onChange={handleChange}
                    >
                      <option value="Besprechungsraum 1">Besprechungsraum 1</option>
                      <option value="Besprechungsraum 2">Besprechungsraum 2</option>
                      <option value="Konferenzraum A">Konferenzraum A</option>
                      <option value="Online (Teams)">Online (Teams)</option>
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Interviewer/in</label>
                    <input
                      type="text"
                      className="form-control"
                      name="interviewer"
                      value={neuerTermin.interviewer}
                      onChange={handleChange}
                      placeholder="z.B. Vivian Rutz, HR-Leiterin"
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Notizen</label>
                    <textarea
                      className="form-control"
                      name="notizen"
                      rows="2"
                      value={neuerTermin.notizen}
                      onChange={handleChange}
                      placeholder="z.B. Fachliche Schwerpunkte vorbereiten"
                    />
                  </div>

                  <button type="submit" className="btn btn-dark w-100">
                    Termin erstellen
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Rechte Spalte: Geplante Termine */}
        <div className="col-md-7">
          <div className="card">
            <div className="card-header">
              <strong>Geplante Gespräche</strong>
              <span className="badge bg-dark ms-2">{termine.length}</span>
            </div>
            <div className="card-body">
              {termine.length === 0 ? (
                <p className="text-muted text-center py-4">
                  Noch keine Gespräche geplant
                </p>
              ) : (
                <div className="list-group">
                  {termine
                    .sort((a, b) => `${a.datum}${a.zeit}`.localeCompare(`${b.datum}${b.zeit}`))
                    .map(t => (
                      <div key={t.id} className="list-group-item">
                        <div className="d-flex justify-content-between align-items-start">
                          <div>
                            <h6 className="mb-1">{t.bewerber}</h6>
                            <small className="text-muted">
                              {new Date(t.datum).toLocaleDateString('de-CH')} um {t.zeit} Uhr
                              &middot; {t.raum}
                            </small>
                            <br />
                            <small className="text-muted">
                              Interviewer: {t.interviewer}
                            </small>
                            {t.notizen && (
                              <p className="mb-0 mt-1"><small>{t.notizen}</small></p>
                            )}
                          </div>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleTerminLoeschen(t.id)}
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))
                  }
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Gespraechsplanung;
