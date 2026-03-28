/**
 * context/AuthContext.jsx – State Management und Auth-Modul (Client-Tier)
 * 
 * Vereint zwei Komponenten aus dem Paketdiagramm:
 * - State Management (React Context): Verwaltet den globalen Anwendungszustand
 * - Auth-Modul: Verwaltet den clientseitigen Authentifizierungsstatus
 * 
 * Stellt den Login-Status, Benutzerinfos und Token-Verwaltung
 * ueber React Context API allen Komponenten zur Verfuegung.
 */

import { createContext, useContext, useState, useEffect } from 'react';
import { login as apiLogin, logout as apiLogout } from '../services/apiService';

// Context erstellen
const AuthContext = createContext(null);

/**
 * AuthProvider – Wrapper-Komponente, die den Auth-Status
 * fuer die gesamte Applikation bereitstellt.
 */
export const AuthProvider = ({ children }) => {
  const [benutzer, setBenutzer] = useState(null);
  const [istAngemeldet, setIstAngemeldet] = useState(false);
  const [laedt, setLaedt] = useState(true);

  // Beim App-Start pruefen, ob ein gueltiges Token vorhanden ist
  useEffect(() => {
    const token = localStorage.getItem('jwt_token');
    if (token) {
      // Token vorhanden – Benutzer als angemeldet markieren
      setIstAngemeldet(true);
      setBenutzer({ name: 'HR Administrator', rolle: 'sachbearbeiter' });
    }
    setLaedt(false);
  }, []);

  /**
   * Login-Funktion: Sendet Anmeldedaten an den Server
   * und speichert das JWT-Token bei Erfolg.
   */
  const anmelden = async (benutzername, passwort) => {
    const antwort = await apiLogin(benutzername, passwort);
    setBenutzer(antwort.benutzer);
    setIstAngemeldet(true);
    return antwort;
  };

  /**
   * Logout-Funktion: Entfernt das Token und setzt
   * den Zustand zurueck.
   */
  const abmelden = () => {
    apiLogout();
    setBenutzer(null);
    setIstAngemeldet(false);
  };

  // Context-Wert, der allen Kind-Komponenten zur Verfuegung steht
  const wert = {
    benutzer,
    istAngemeldet,
    laedt,
    anmelden,
    abmelden
  };

  return (
    <AuthContext.Provider value={wert}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Custom Hook: Einfacher Zugriff auf den Auth-Context.
 * Verwendung: const { istAngemeldet, anmelden } = useAuth();
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth muss innerhalb eines AuthProviders verwendet werden');
  }
  return context;
};
