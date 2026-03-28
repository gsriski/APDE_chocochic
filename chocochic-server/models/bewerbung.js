/**
 * models/bewerbung.js – Mongoose-Schema fuer das Datenobjekt «Bewerbung»
 * 
 * Gehoert zur Schicht: Data Access Tier
 * 
 * Dieses Schema bildet exakt die Felder der OpenAPI-Spezifikation
 * (YAML) aus Aufgabe 4.1 ab. Es definiert Validierungsregeln,
 * Standardwerte und den Status-Enum fuer den Bewerbungsprozess.
 */

const mongoose = require('mongoose');

/**
 * Erlaubte Status-Werte fuer eine Bewerbung.
 * Entspricht dem enum in der OpenAPI-Spezifikation:
 * [eingegangen, in_pruefung, eingeladen, abgelehnt, angenommen]
 */
const BEWERBUNG_STATUS = [
  'eingegangen',
  'in_pruefung',
  'eingeladen',
  'abgelehnt',
  'angenommen'
];

/**
 * Mongoose-Schema fuer das Datenobjekt «Bewerbung».
 * 
 * Die Felder entsprechen 1:1 dem Schema «Bewerbung» in der
 * OpenAPI-Spezifikation (components/schemas/Bewerbung).
 */
const bewerbungSchema = new mongoose.Schema(
  {
    // Referenz zur ausgeschriebenen Stelle
    stelleId: {
      type: String,
      required: [true, 'stelleId ist ein Pflichtfeld']
    },

    // Persoenliche Daten des Bewerbers
    vorname: {
      type: String,
      required: [true, 'Vorname ist ein Pflichtfeld'],
      trim: true,
      maxlength: [100, 'Vorname darf maximal 100 Zeichen lang sein']
    },
    nachname: {
      type: String,
      required: [true, 'Nachname ist ein Pflichtfeld'],
      trim: true,
      maxlength: [100, 'Nachname darf maximal 100 Zeichen lang sein']
    },
    email: {
      type: String,
      required: [true, 'E-Mail ist ein Pflichtfeld'],
      trim: true,
      lowercase: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Bitte eine gueltige E-Mail-Adresse eingeben'
      ]
    },
    telefon: {
      type: String,
      trim: true
    },

    // Bewerbungsunterlagen
    lebenslaufUrl: {
      type: String,
      trim: true
    },
    motivationsschreiben: {
      type: String
    },

    // Bewerbungsstatus (wird durch HR-Sachbearbeiter verwaltet)
    status: {
      type: String,
      enum: {
        values: BEWERBUNG_STATUS,
        message: 'Status muss einer der folgenden Werte sein: ' + BEWERBUNG_STATUS.join(', ')
      },
      default: 'eingegangen'
    },

    // LinkedIn-Integration (gemaess Ausgangslage)
    linkedinProfilUrl: {
      type: String,
      trim: true
    }
  },
  {
    // Automatische Zeitstempel: erstelltAm (createdAt) und aktualisiertAm (updatedAt)
    timestamps: {
      createdAt: 'erstelltAm',
      updatedAt: 'aktualisiertAm'
    }
  }
);

/**
 * Virtuelle Eigenschaft: Gibt die ID als 'id' zurueck (statt '_id').
 * Dies entspricht dem Feld 'id' in der OpenAPI-Spezifikation.
 */
bewerbungSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

// Modell exportieren
module.exports = mongoose.model('Bewerbung', bewerbungSchema);

// Status-Konstanten exportieren (fuer Validierung in anderen Schichten)
module.exports.BEWERBUNG_STATUS = BEWERBUNG_STATUS;
