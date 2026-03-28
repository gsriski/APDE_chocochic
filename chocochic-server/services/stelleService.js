/**
 * services/stelleService.js – Stellen Service (Business Tier)
 * 
 * Geschaeftslogik fuer die Verwaltung von Stellenausschreibungen.
 * Ermoeglicht CRUD-Operationen und zaehlt die Bewerbungen pro Stelle.
 */

const Stelle = require('../models/stelle');
const Bewerbung = require('../models/bewerbung');

/**
 * Alle Stellen abrufen, inklusive Anzahl Bewerbungen pro Stelle.
 */
const getAlleStellen = async (statusFilter = '') => {
  const query = statusFilter ? { status: statusFilter } : {};
  const stellen = await Stelle.find(query).sort({ erstelltAm: -1 });

  // Fuer jede Stelle die Anzahl Bewerbungen zaehlen
  const stellenMitAnzahl = await Promise.all(
    stellen.map(async (stelle) => {
      const anzahlBewerbungen = await Bewerbung.countDocuments({
        stelleId: stelle.id
      });
      const obj = stelle.toJSON();
      obj.anzahlBewerbungen = anzahlBewerbungen;
      return obj;
    })
  );

  return stellenMitAnzahl;
};

/**
 * Einzelne Stelle abrufen mit Anzahl Bewerbungen.
 */
const getStelleById = async (id) => {
  const stelle = await Stelle.findById(id);
  if (!stelle) return null;

  const anzahlBewerbungen = await Bewerbung.countDocuments({
    stelleId: stelle.id
  });

  const obj = stelle.toJSON();
  obj.anzahlBewerbungen = anzahlBewerbungen;
  return obj;
};

/**
 * Neue Stelle erstellen.
 */
const erstelleStelle = async (daten) => {
  const stelle = new Stelle(daten);
  const gespeichert = await stelle.save();
  const obj = gespeichert.toJSON();
  obj.anzahlBewerbungen = 0;
  return obj;
};

/**
 * Stelle aktualisieren.
 */
const aktualisiereStelle = async (id, daten) => {
  const stelle = await Stelle.findByIdAndUpdate(id, daten, {
    new: true,
    runValidators: true
  });
  return stelle;
};

/**
 * Stelle loeschen.
 */
const loescheStelle = async (id) => {
  const stelle = await Stelle.findByIdAndDelete(id);
  return stelle;
};

module.exports = {
  getAlleStellen,
  getStelleById,
  erstelleStelle,
  aktualisiereStelle,
  loescheStelle
};
