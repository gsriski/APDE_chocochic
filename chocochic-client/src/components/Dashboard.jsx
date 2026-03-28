/**
 * components/Dashboard.jsx – Uebersichtsseite (Zentrales Formular 1)
 * 
 * Layout gemaess Wireframe:
 * 1. Begruessungstext
 * 2. Vier Stat-Karten (neue Bewerbungen, in Pruefung, Interviews heute, Total offene)
 * 3. Zwei-Spalten-Layout:
 *    - Links: Neueste Bewerbungen (Tabelle)
 *    - Rechts: Heutige Termine (Liste)
 * 4. Zuletzt bearbeitete Bewerbungen (Tabelle)
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { holeBewerbungen, holeStellen } from '../services/apiService';

const Dashboard = () => {
  const { benutzer } = useAuth();
  const navigate = useNavigate();
  const [bewerbungen, setBewerbungen] = useState([]);
  const [stellen, setStellen] = useState({});
  const [laedt, setLaedt] = useState(true);
  const [fehler, setFehler] = useState('');

  // Bewerbungen und Stellen beim Laden der Seite abrufen
  useEffect(() => {
    const ladeDaten = async () => {
      try {
        // Stellen als Lookup-Map laden (ID → Titel)
        const stellenDaten = await holeStellen();
        const stellenMap = {};
        stellenDaten.forEach(s => { stellenMap[s.id] = s.titel; });
        setStellen(stellenMap);

        const daten = await holeBewerbungen('', 100, 0);
        setBewerbungen(daten.bewerbungen);
      } catch (err) {
        setFehler(err.message);
      } finally {
        setLaedt(false);
      }
    };
    ladeDaten();
  }, []);

  // Tageszeit-abhaengige Begruessing
  const stunde = new Date().getHours();
  const gruss = stunde < 12 ? 'Guten Morgen' : stunde < 18 ? 'Guten Tag' : 'Guten Abend';
  const vorname = benutzer?.name?.split(' ')[0] || 'Benutzer';

  // Status-Kennzahlen berechnen
  const neueBewerbungen = bewerbungen.filter(b => b.status === 'eingegangen').length;
  const inPruefung = bewerbungen.filter(b => b.status === 'in_pruefung').length;
  const eingeladen = bewerbungen.filter(b => b.status === 'eingeladen').length;
  const totalOffen = bewerbungen.filter(b =>
    ['eingegangen', 'in_pruefung', 'eingeladen'].includes(b.status)
  ).length;

  // Neueste Bewerbungen (nach Erstelldatum, Top 5)
  const neueste = [...bewerbungen]
    .sort((a, b) => new Date(b.erstelltAm) - new Date(a.erstelltAm))
    .slice(0, 5);

  // Zuletzt bearbeitete Bewerbungen (nach Aktualisierungsdatum, Top 5)
  const zuletztBearbeitet = [...bewerbungen]
    .filter(b => b.aktualisiertAm !== b.erstelltAm) // Nur tatsaechlich bearbeitete
    .sort((a, b) => new Date(b.aktualisiertAm) - new Date(a.aktualisiertAm))
    .slice(0, 5);

  // Beispiel-Termine (im Prototyp clientseitig, da kein Termin-Endpunkt)
  const heutigeTermine = [
    { zeit: '09:00', text: 'Team Meeting' },
    { zeit: '10:00', text: `Erstgespräch: ${eingeladen > 0 && bewerbungen.find(b => b.status === 'eingeladen') ? bewerbungen.find(b => b.status === 'eingeladen').vorname : 'Kandidat'}` },
    { zeit: '14:00', text: 'Zweitgespräch: Kandidat/in' }
  ];

  if (laedt) {
    return <div className="text-center mt-5"><div className="spinner-border" /></div>;
  }

  return (
    <div>
      {fehler && <div className="alert alert-danger">{fehler}</div>}

      {/* Begruessung gemaess Wireframe */}
      <h3 className="mb-4">{gruss}, {vorname}!</h3>

      {/* Stat-Karten (4 Stueck in einer Reihe gemaess Wireframe) */}
      <div className="row g-3 mb-4">
        <div className="col-md-3 col-6">
          <div className="stat-card">
            <div className="stat-zahl">{neueBewerbungen}</div>
            <div className="stat-label">neue Bewerbungen</div>
          </div>
        </div>
        <div className="col-md-3 col-6">
          <div className="stat-card">
            <div className="stat-zahl">{inPruefung}</div>
            <div className="stat-label">in Prüfung</div>
          </div>
        </div>
        <div className="col-md-3 col-6">
          <div className="stat-card">
            <div className="stat-zahl">{eingeladen}</div>
            <div className="stat-label">Interviews heute</div>
          </div>
        </div>
        <div className="col-md-3 col-6">
          <div className="stat-card">
            <div className="stat-zahl">{totalOffen}</div>
            <div className="stat-label">Total offene</div>
          </div>
        </div>
      </div>

      {/* Zwei-Spalten-Layout: Neueste Bewerbungen + Heutige Termine */}
      <div className="row g-4 mb-4">
        {/* Links: Neueste Bewerbungen */}
        <div className="col-md-8">
          <h5 className="mb-3">Neueste Bewerbungen</h5>
          <div className="table-card">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Stelle</th>
                  <th>Status</th>
                  <th>Datum</th>
                </tr>
              </thead>
              <tbody>
                {neueste.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center text-muted py-3">
                      Noch keine Bewerbungen vorhanden
                    </td>
                  </tr>
                ) : (
                  neueste.map(b => (
                    <tr key={b.id} onClick={() => navigate(`/bewerbung/${b.id}`)}>
                      <td>{b.vorname} {b.nachname}</td>
                      <td>{stellen[b.stelleId] || b.stelleId}</td>
                      <td>{statusLabel(b.status)}</td>
                      <td>{new Date(b.erstelltAm).toLocaleDateString('de-CH')}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Rechts: Heutige Termine */}
        <div className="col-md-4">
          <h5 className="mb-3">Heutige Termine</h5>
          <div className="table-card" style={{ padding: '12px 16px' }}>
            {heutigeTermine.map((t, i) => (
              <div key={i} className="termin-eintrag">
                <span className="termin-zeit">{t.zeit}</span>
                <span className="termin-text">{t.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Zuletzt bearbeitete Bewerbungen */}
      <h5 className="mb-3">Zuletzt bearbeitete Bewerbungen</h5>
      <div className="table-card">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Stelle</th>
              <th>Status</th>
              <th>Zuletzt geändert</th>
            </tr>
          </thead>
          <tbody>
            {zuletztBearbeitet.length === 0 ? (
              <tr>
                <td colSpan="4" className="text-center text-muted py-3">
                  Noch keine bearbeiteten Bewerbungen
                </td>
              </tr>
            ) : (
              zuletztBearbeitet.map(b => (
                <tr key={b.id} onClick={() => navigate(`/bewerbung/${b.id}`)}>
                  <td>{b.vorname} {b.nachname}</td>
                  <td>{stellen[b.stelleId] || b.stelleId}</td>
                  <td>{statusLabel(b.status)}</td>
                  <td>{new Date(b.aktualisiertAm).toLocaleDateString('de-CH')}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Status-Label auf Deutsch
const statusLabel = (s) => ({
  eingegangen: 'Eingegangen',
  in_pruefung: 'In Prüfung',
  eingeladen: 'Eingeladen',
  abgelehnt: 'Abgelehnt',
  angenommen: 'Angenommen'
}[s] || s);

export default Dashboard;
