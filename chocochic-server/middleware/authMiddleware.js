/**
 * middleware/authMiddleware.js – Authentication & Authorization
 * 
 * Gehoert zur Schicht: API Gateway / Web Tier
 * 
 * Implementiert zwei Authentifizierungsmechanismen gemaess der
 * OpenAPI-Spezifikation:
 * 
 * 1. bearerAuth (JWT) – Fuer interne HR-Sachbearbeiter
 *    → Berechtigt zu allen CRUD-Operationen
 * 
 * 2. apiKeyAuth (X-API-Key) – Fuer externe Personalvermittler
 *    → Berechtigt nur zu GET und POST (Lesen + Einreichen)
 * 
 * Die Security-Logik entspricht dem differenzierten Zugriff aus
 * der YAML-Spezifikation: PUT und DELETE erfordern bearerAuth,
 * GET und POST akzeptieren beide Methoden.
 */

const jwt = require('jsonwebtoken');

/**
 * Allgemeine Authentifizierung: Akzeptiert JWT ODER API-Key.
 * Wird fuer GET und POST verwendet (globale Security in der YAML-Spec).
 * 
 * Prueft zuerst den Authorization-Header auf ein Bearer-Token,
 * dann den X-API-Key-Header auf einen gueltigen Partner-Schluessel.
 */
const authentifizieren = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const apiKey = req.headers['x-api-key'];

  // Variante 1: JWT Bearer Token (interne Benutzer)
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.benutzer = decoded; // Benutzerinfos im Request speichern
      req.authMethode = 'jwt'; // Authentifizierungsmethode merken
      return next();
    } catch (error) {
      return res.status(401).json({
        fehler: 'Ungueltiges oder abgelaufenes JWT-Token'
      });
    }
  }

  // Variante 2: API-Key (externe Partner)
  if (apiKey) {
    if (apiKey === process.env.PARTNER_API_KEY) {
      req.benutzer = { rolle: 'partner', name: 'Personalvermittler' };
      req.authMethode = 'apikey';
      return next();
    } else {
      return res.status(401).json({
        fehler: 'Ungueltiger API-Key'
      });
    }
  }

  // Kein Authentifizierungsmerkmal gefunden
  return res.status(401).json({
    fehler: 'Nicht autorisiert – Bearer-Token oder X-API-Key erforderlich'
  });
};

/**
 * Nur interne Benutzer (JWT) zulassen.
 * Wird fuer PUT und DELETE verwendet, da diese Operationen
 * gemaess der OpenAPI-Spec nur mit bearerAuth erreichbar sind.
 * 
 * Partner, die mit API-Key authentifiziert sind, erhalten einen
 * 403-Fehler (Zugriff verweigert), nicht 401 (nicht autorisiert),
 * da sie zwar authentifiziert, aber nicht berechtigt sind.
 */
const nurIntern = (req, res, next) => {
  if (req.authMethode !== 'jwt') {
    return res.status(403).json({
      fehler: 'Zugriff verweigert – nur interne Benutzer (JWT) berechtigt'
    });
  }
  next();
};

/**
 * Hilfsfunktion: JWT-Token generieren.
 * Wird beim Login-Prozess verwendet, um internen Benutzern
 * ein zeitlich begrenztes Token auszustellen.
 * 
 * @param {Object} benutzer - Benutzerdaten (id, name, rolle)
 * @returns {String} Signiertes JWT-Token
 */
const tokenGenerieren = (benutzer) => {
  return jwt.sign(
    {
      id: benutzer.id,
      name: benutzer.name,
      rolle: benutzer.rolle
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  );
};

module.exports = { authentifizieren, nurIntern, tokenGenerieren };
