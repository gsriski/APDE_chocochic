/**
 * server.js – Einstiegspunkt der ChocoChic Personalgewinnungsplattform
 * 
 * Initialisiert den Express-Server, bindet die Middleware ein und
 * stellt die Verbindung zur MongoDB-Datenbank her.
 * 
 * Architektur: Entspricht dem API Gateway / Web Tier im Paketdiagramm.
 * Der Server nimmt alle eingehenden HTTP-Requests entgegen und leitet
 * sie ueber das Routing an die entsprechenden Services weiter.
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const { connectDB } = require('./config/db');
const bewerbungRoutes = require('./routes/bewerbungRoutes');
const stelleRoutes = require('./routes/stelleRoutes');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

// Umgebungsvariablen laden
dotenv.config();

// Express-Applikation initialisieren
const app = express();
const PORT = process.env.PORT || 3000;

// ============================================================
// Middleware-Konfiguration (API Gateway / Web Tier)
// ============================================================

// Sicherheits-Header setzen (helmet schuetzt vor gaengigen Web-Schwachstellen)
app.use(helmet());

// CORS aktivieren (erlaubt Cross-Origin-Requests von Client-Apps)
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3001'], // Vite Dev-Server + Mobile
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key']
}));

// JSON-Body-Parser (fuer eingehende POST/PUT-Requests)
app.use(express.json());

// ============================================================
// Routen einbinden
// ============================================================

// Basis-Route fuer Health-Check
app.get('/', (req, res) => {
  res.json({
    applikation: 'ChocoChic Personalgewinnungsplattform API',
    version: '1.0.0',
    status: 'aktiv',
    dokumentation: '/api/v1/bewerbungen'
  });
});

// Bewerbungs-API unter /api/v1 einbinden
app.use('/api/v1/bewerbungen', bewerbungRoutes);

// Stellen-API unter /api/v1 einbinden
app.use('/api/v1/stellen', stelleRoutes);

// ============================================================
// Fehlerbehandlung
// ============================================================

// 404 – Route nicht gefunden
app.use(notFoundHandler);

// Zentrale Fehlerbehandlung fuer alle unerwarteten Fehler
app.use(errorHandler);

// ============================================================
// Server starten und Datenbankverbindung herstellen
// ============================================================

/**
 * Startet den Server erst nach erfolgreicher DB-Verbindung.
 * Dies stellt sicher, dass die API keine Requests annimmt,
 * bevor die Persistenzschicht bereit ist.
 */
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`[Server] ChocoChic API laeuft auf Port ${PORT}`);
      console.log(`[Server] Umgebung: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('[Server] Fehler beim Starten:', error.message);
    process.exit(1);
  }
};

startServer();

// Export fuer Tests
module.exports = app;
