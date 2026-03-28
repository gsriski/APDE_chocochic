/**
 * models/stelle.js – Mongoose-Schema fuer das Datenobjekt «Stelle»
 * 
 * Gehoert zur Schicht: Data Access Tier
 * 
 * Bildet die ausgeschriebenen Stellen der ChocoChic AG ab.
 * HR-Sachbearbeiter koennen Stellen erstellen, bearbeiten und
 * einsehen, wie viele Bewerbungen pro Stelle eingegangen sind.
 */

const mongoose = require('mongoose');

const STELLE_STATUS = ['offen', 'geschlossen', 'entwurf'];

const stelleSchema = new mongoose.Schema(
  {
    titel: {
      type: String,
      required: [true, 'Stellentitel ist ein Pflichtfeld'],
      trim: true,
      maxlength: [200, 'Titel darf maximal 200 Zeichen lang sein']
    },
    abteilung: {
      type: String,
      required: [true, 'Abteilung ist ein Pflichtfeld'],
      trim: true
    },
    standort: {
      type: String,
      required: [true, 'Standort ist ein Pflichtfeld'],
      trim: true
    },
    beschreibung: {
      type: String,
      trim: true
    },
    pensum: {
      type: String,
      trim: true
    },
    status: {
      type: String,
      enum: {
        values: STELLE_STATUS,
        message: 'Status muss einer der folgenden Werte sein: ' + STELLE_STATUS.join(', ')
      },
      default: 'offen'
    }
  },
  {
    timestamps: {
      createdAt: 'erstelltAm',
      updatedAt: 'aktualisiertAm'
    }
  }
);

stelleSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('Stelle', stelleSchema);
module.exports.STELLE_STATUS = STELLE_STATUS;
