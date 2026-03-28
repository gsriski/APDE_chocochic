/**
 * middleware/errorHandler.js – Zentrale Fehlerbehandlung
 * 
 * Gehoert zur Schicht: API Gateway / Web Tier
 * 
 * Faengt alle unbehandelten Fehler ab und gibt eine einheitliche
 * JSON-Fehlerantwort zurueck. Dies stellt sicher, dass die API
 * niemals HTML-Fehlermeldungen oder Stack-Traces an den Client sendet.
 */

/**
 * Handler fuer nicht gefundene Routen (404).
 * Wird aufgerufen, wenn keine Route zur angefragten URL passt.
 */
const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    fehler: 'Route nicht gefunden',
    pfad: req.originalUrl,
    methode: req.method
  });
};

/**
 * Zentraler Fehler-Handler fuer die gesamte Applikation.
 * 
 * Behandelt verschiedene Fehlertypen:
 * - Mongoose-Validierungsfehler (ungueltige Eingabedaten)
 * - Mongoose-CastError (ungueltige ObjectId im URL-Parameter)
 * - Duplicate-Key-Fehler (z.B. doppelte E-Mail)
 * - Allgemeine Serverfehler
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let nachricht = err.message || 'Interner Serverfehler';

  // Mongoose: Validierungsfehler (z.B. Pflichtfeld fehlt, Enum ungueltig)
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const felder = Object.values(err.errors).map(e => e.message);
    nachricht = `Validierungsfehler: ${felder.join(', ')}`;
  }

  // Mongoose: Ungueltige ObjectId (z.B. /bewerbungen/abc statt gueltige ID)
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 400;
    nachricht = 'Ungueltige ID im Anfragepfad';
  }

  // MongoDB: Duplicate-Key (Code 11000)
  if (err.code === 11000) {
    statusCode = 409;
    nachricht = 'Ein Datensatz mit diesen Daten existiert bereits';
  }

  // Fehler loggen (nur in der Konsole, nicht an den Client)
  console.error(`[Fehler] ${statusCode} – ${nachricht}`);
  if (process.env.NODE_ENV === 'development') {
    console.error(err.stack);
  }

  // Einheitliche JSON-Fehlerantwort
  res.status(statusCode).json({
    fehler: nachricht,
    status: statusCode
  });
};

module.exports = { errorHandler, notFoundHandler };
