/**
 * config/db.js – Datenbank-Konfiguration (Persistence Tier)
 * 
 * Stellt die Verbindung zur MongoDB-Datenbank her.
 * Verwendet Mongoose als ODM-Layer (Object Document Mapper),
 * wie im Technologie-Stack definiert.
 */

const mongoose = require('mongoose');

/**
 * Verbindung zur MongoDB herstellen.
 * Die URI wird aus den Umgebungsvariablen gelesen (.env).
 * Bei Fehlern wird der Prozess beendet, da ohne Datenbank
 * keine sinnvolle API-Funktionalitaet moeglich ist.
 */
const connectDB = async () => {
  try {
    // Verbindungsoptionen zusammenbauen
    // Benutzername und Passwort werden separat uebergeben,
    // um Probleme mit Sonderzeichen in der URI zu vermeiden
    const optionen = {};

    if (process.env.MONGODB_USER && process.env.MONGODB_PASS) {
      optionen.auth = {
        username: process.env.MONGODB_USER,
        password: process.env.MONGODB_PASS
      };
      optionen.authSource = process.env.MONGODB_AUTH_SOURCE || 'admin';
    }

    const conn = await mongoose.connect(process.env.MONGODB_URI, optionen);
    console.log(`[DB] MongoDB verbunden: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[DB] Verbindungsfehler: ${error.message}`);
    process.exit(1);
  }
};

/**
 * Datenbankverbindung trennen (fuer Tests und Graceful Shutdown).
 */
const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    console.log('[DB] MongoDB-Verbindung getrennt');
  } catch (error) {
    console.error(`[DB] Fehler beim Trennen: ${error.message}`);
  }
};

module.exports = { connectDB, disconnectDB };
