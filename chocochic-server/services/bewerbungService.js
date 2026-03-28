/**
 * services/bewerbungService.js – Bewerber Service (Business Tier)
 * 
 * Enthaelt die Kern-Geschaeftslogik fuer das Datenobjekt «Bewerbung».
 * Dieser Service kapselt alle CRUD-Operationen und stellt sicher,
 * dass die Geschaeftsregeln eingehalten werden.
 * 
 * Die Trennung zwischen Route (API Gateway) und Service (Business Tier)
 * gewaehrleistet die Modularitaet gemaess dem Paketdiagramm.
 */

const Bewerbung = require('../models/bewerbung');

/**
 * Alle Bewerbungen abrufen mit optionaler Filterung und Pagination.
 * 
 * @param {Object} filter - Filterkriterien (z.B. { status: 'eingegangen' })
 * @param {Number} limit - Maximale Anzahl Ergebnisse (Standard: 20)
 * @param {Number} offset - Anzahl zu ueberspringender Ergebnisse (Standard: 0)
 * @returns {Array} Liste der Bewerbungen
 */
const getAlleBewerbungen = async (filter = {}, limit = 20, offset = 0) => {
  // Query zusammenbauen: nur gueltige Filter-Felder verwenden
  const query = {};
  if (filter.status) {
    query.status = filter.status;
  }

  const bewerbungen = await Bewerbung
    .find(query)
    .sort({ erstelltAm: -1 }) // Neueste zuerst
    .skip(offset)
    .limit(limit);

  // Gesamtanzahl fuer Pagination-Metadaten
  const total = await Bewerbung.countDocuments(query);

  return { bewerbungen, total, limit, offset };
};

/**
 * Einzelne Bewerbung anhand der ID abrufen.
 * 
 * @param {String} id - MongoDB ObjectId der Bewerbung
 * @returns {Object|null} Bewerbungsdokument oder null
 */
const getBewerbungById = async (id) => {
  const bewerbung = await Bewerbung.findById(id);
  return bewerbung;
};

/**
 * Neue Bewerbung erstellen.
 * Der Status wird automatisch auf 'eingegangen' gesetzt.
 * 
 * @param {Object} daten - Bewerbungsdaten gemaess BewerbungCreate-Schema
 * @returns {Object} Erstelltes Bewerbungsdokument
 */
const erstelleBewerbung = async (daten) => {
  // Geschaeftsregel: Neue Bewerbungen starten immer mit Status 'eingegangen'
  const bewerbung = new Bewerbung({
    ...daten,
    status: 'eingegangen'
  });

  const gespeichert = await bewerbung.save();
  return gespeichert;
};

/**
 * Bestehende Bewerbung aktualisieren.
 * Nur die uebergebenen Felder werden geaendert (Partial Update).
 * 
 * Geschaeftsregel: Nur HR-Sachbearbeiter duerfen Bewerbungen aendern.
 * Die Autorisierungspruefung erfolgt in der Auth-Middleware (bearerAuth).
 * 
 * @param {String} id - MongoDB ObjectId der Bewerbung
 * @param {Object} daten - Zu aktualisierende Felder gemaess BewerbungUpdate-Schema
 * @returns {Object|null} Aktualisiertes Dokument oder null
 */
const aktualisiereBewerbung = async (id, daten) => {
  // Nur erlaubte Felder fuer Update zulassen (Whitelist)
  const erlaubteFelder = ['status', 'telefon', 'lebenslaufUrl', 'motivationsschreiben'];
  const updateDaten = {};

  for (const feld of erlaubteFelder) {
    if (daten[feld] !== undefined) {
      updateDaten[feld] = daten[feld];
    }
  }

  const bewerbung = await Bewerbung.findByIdAndUpdate(
    id,
    updateDaten,
    { new: true, runValidators: true } // Gibt das aktualisierte Dokument zurueck
  );

  return bewerbung;
};

/**
 * Bewerbung loeschen.
 * 
 * Geschaeftsregel: Nur HR-Sachbearbeiter duerfen Bewerbungen loeschen.
 * Die Autorisierungspruefung erfolgt in der Auth-Middleware (bearerAuth).
 * 
 * @param {String} id - MongoDB ObjectId der Bewerbung
 * @returns {Object|null} Geloeschtes Dokument oder null
 */
const loescheBewerbung = async (id) => {
  const bewerbung = await Bewerbung.findByIdAndDelete(id);
  return bewerbung;
};

module.exports = {
  getAlleBewerbungen,
  getBewerbungById,
  erstelleBewerbung,
  aktualisiereBewerbung,
  loescheBewerbung
};
