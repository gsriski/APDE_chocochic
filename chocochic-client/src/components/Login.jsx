/**
 * components/Login.jsx – Anmeldeseite
 * 
 * Ermoeglicht HR-Sachbearbeitern die Anmeldung mit Benutzername
 * und Passwort. Bei Erfolg wird ein JWT-Token gespeichert und
 * der Benutzer zum Dashboard weitergeleitet.
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [benutzername, setBenutzername] = useState('');
  const [passwort, setPasswort] = useState('');
  const [fehler, setFehler] = useState('');
  const [laedt, setLaedt] = useState(false);
  const { anmelden } = useAuth();
  const navigate = useNavigate();

  // Formular absenden
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFehler('');
    setLaedt(true);

    try {
      await anmelden(benutzername, passwort);
      navigate('/'); // Weiterleitung zum Dashboard
    } catch (err) {
      setFehler(err.message || 'Anmeldung fehlgeschlagen');
    } finally {
      setLaedt(false);
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
      <div className="card shadow" style={{ width: '400px' }}>
        <div className="card-body p-4">
          {/* Logo und Titel */}
          <div className="text-center mb-4">
            <h2 className="fw-bold">🍫 ChocoChic AG</h2>
            <p className="text-muted">Personalgewinnungsplattform</p>
          </div>

          {/* Fehlermeldung */}
          {fehler && (
            <div className="alert alert-danger" role="alert">
              {fehler}
            </div>
          )}

          {/* Login-Formular */}
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="benutzername" className="form-label">Benutzername</label>
              <input
                type="text"
                className="form-control"
                id="benutzername"
                value={benutzername}
                onChange={(e) => setBenutzername(e.target.value)}
                placeholder="z.B. hr-admin"
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="passwort" className="form-label">Passwort</label>
              <input
                type="password"
                className="form-control"
                id="passwort"
                value={passwort}
                onChange={(e) => setPasswort(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-dark w-100"
              disabled={laedt}
            >
              {laedt ? 'Wird angemeldet...' : 'Anmelden'}
            </button>
          </form>

          {/* Hinweis fuer den Prototyp */}
          <div className="mt-3 p-2 bg-light rounded">
            <small className="text-muted">
              <strong>Prototyp-Zugangsdaten:</strong><br />
              Benutzer: hr-admin / Passwort: chocochic2026
            </small>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
