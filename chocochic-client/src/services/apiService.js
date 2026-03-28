/**
 * services/apiService.js – API-Service-Layer (Client-Tier)
 * 
 * Kapselt die gesamte HTTP-Kommunikation mit dem Backend.
 * Entspricht der Komponente «API-Service-Layer» im Paketdiagramm.
 * 
 * - Verwaltet Authentifizierungs-Header (JWT-Token)
 * - Stellt zentrale Funktionen fuer alle CRUD-Operationen bereit
 * - Uebernimmt die einheitliche Fehlerbehandlung bei API-Aufrufen
 */

const API_BASE = '/api/v1/bewerbungen';

/**
 * Hilfsfunktion: Erstellt die Header mit Authentifizierung.
 * Liest das JWT-Token aus dem localStorage (Auth-Modul).
 */
const getHeaders = () => {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('jwt_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

/**
 * Hilfsfunktion: Verarbeitet die Server-Antwort einheitlich.
 * Wirft einen Fehler bei nicht-erfolgreichen Statuscodes.
 */
const verarbeiteAntwort = async (response) => {
  if (response.status === 204) {
    return null; // Kein Inhalt (z.B. nach DELETE)
  }
  const daten = await response.json();
  if (!response.ok) {
    throw new Error(daten.fehler || `Serverfehler (${response.status})`);
  }
  return daten;
};

// ============================================================
// CRUD-Operationen fuer Bewerbungen
// ============================================================

/**
 * Login – JWT-Token vom Server erhalten.
 * Speichert das Token im localStorage fuer nachfolgende Requests.
 */
export const login = async (benutzername, passwort) => {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ benutzername, passwort })
  });
  const daten = await verarbeiteAntwort(response);
  if (daten.token) {
    localStorage.setItem('jwt_token', daten.token);
  }
  return daten;
};

/**
 * Logout – Token aus dem localStorage entfernen.
 */
export const logout = () => {
  localStorage.removeItem('jwt_token');
};

/**
 * GET /bewerbungen – Alle Bewerbungen abrufen.
 * Unterstuetzt Filterung nach Status und Pagination.
 */
export const holeBewerbungen = async (status = '', limit = 20, offset = 0) => {
  const params = new URLSearchParams();
  if (status) params.append('status', status);
  params.append('limit', limit);
  params.append('offset', offset);

  const response = await fetch(`${API_BASE}?${params}`, {
    headers: getHeaders()
  });
  return verarbeiteAntwort(response);
};

/**
 * GET /bewerbungen/:id – Einzelne Bewerbung abrufen.
 */
export const holeBewerbung = async (id) => {
  const response = await fetch(`${API_BASE}/${id}`, {
    headers: getHeaders()
  });
  return verarbeiteAntwort(response);
};

/**
 * POST /bewerbungen – Neue Bewerbung erstellen.
 */
export const erstelleBewerbung = async (daten) => {
  const response = await fetch(API_BASE, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(daten)
  });
  return verarbeiteAntwort(response);
};

/**
 * PUT /bewerbungen/:id – Bewerbung aktualisieren.
 * Nur fuer interne Benutzer (JWT / bearerAuth).
 */
export const aktualisiereBewerbung = async (id, daten) => {
  const response = await fetch(`${API_BASE}/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(daten)
  });
  return verarbeiteAntwort(response);
};

/**
 * DELETE /bewerbungen/:id – Bewerbung loeschen.
 * Nur fuer interne Benutzer (JWT / bearerAuth).
 */
export const loescheBewerbung = async (id) => {
  const response = await fetch(`${API_BASE}/${id}`, {
    method: 'DELETE',
    headers: getHeaders()
  });
  return verarbeiteAntwort(response);
};

// ============================================================
// CRUD-Operationen fuer Stellen
// ============================================================

const STELLEN_BASE = '/api/v1/stellen';

/**
 * GET /stellen – Alle Stellen abrufen (inkl. Bewerbungsanzahl).
 */
export const holeStellen = async (status = '') => {
  const params = status ? `?status=${status}` : '';
  const response = await fetch(`${STELLEN_BASE}${params}`, {
    headers: getHeaders()
  });
  return verarbeiteAntwort(response);
};

/**
 * GET /stellen/:id – Einzelne Stelle abrufen.
 */
export const holeStelle = async (id) => {
  const response = await fetch(`${STELLEN_BASE}/${id}`, {
    headers: getHeaders()
  });
  return verarbeiteAntwort(response);
};

/**
 * POST /stellen – Neue Stelle erstellen.
 */
export const erstelleStelle = async (daten) => {
  const response = await fetch(STELLEN_BASE, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(daten)
  });
  return verarbeiteAntwort(response);
};

/**
 * PUT /stellen/:id – Stelle aktualisieren.
 */
export const aktualisiereStelle = async (id, daten) => {
  const response = await fetch(`${STELLEN_BASE}/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(daten)
  });
  return verarbeiteAntwort(response);
};

/**
 * DELETE /stellen/:id – Stelle loeschen.
 */
export const loescheStelle = async (id) => {
  const response = await fetch(`${STELLEN_BASE}/${id}`, {
    method: 'DELETE',
    headers: getHeaders()
  });
  return verarbeiteAntwort(response);
};


