/**
 * routes/stelleRoutes.js – REST API Routen fuer Stellen (API Gateway / Web Tier)
 * 
 * Endpunkte fuer die Verwaltung von Stellenausschreibungen.
 * Alle Endpunkte erfordern JWT-Authentifizierung (nur intern).
 */

const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { authentifizieren, nurIntern } = require('../middleware/authMiddleware');
const stelleService = require('../services/stelleService');

// Validierungsregeln
const stelleValidierung = [
  body('titel').notEmpty().withMessage('Stellentitel ist ein Pflichtfeld'),
  body('abteilung').notEmpty().withMessage('Abteilung ist ein Pflichtfeld'),
  body('standort').notEmpty().withMessage('Standort ist ein Pflichtfeld'),
  body('beschreibung').optional().isString(),
  body('pensum').optional().isString(),
  body('status').optional().isIn(['offen', 'geschlossen', 'entwurf'])
];

const validierungPruefen = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      fehler: 'Validierungsfehler',
      details: errors.array().map(e => e.msg)
    });
  }
  next();
};

// GET /stellen – Alle Stellen abrufen (mit Bewerbungsanzahl)
router.get('/',
  authentifizieren,
  async (req, res, next) => {
    try {
      const { status } = req.query;
      const stellen = await stelleService.getAlleStellen(status || '');
      res.status(200).json(stellen);
    } catch (error) {
      next(error);
    }
  }
);

// GET /stellen/:id – Einzelne Stelle abrufen
router.get('/:id',
  authentifizieren,
  async (req, res, next) => {
    try {
      const stelle = await stelleService.getStelleById(req.params.id);
      if (!stelle) {
        return res.status(404).json({ fehler: 'Stelle nicht gefunden' });
      }
      res.status(200).json(stelle);
    } catch (error) {
      next(error);
    }
  }
);

// POST /stellen – Neue Stelle erstellen (nur intern)
router.post('/',
  authentifizieren,
  nurIntern,
  stelleValidierung,
  validierungPruefen,
  async (req, res, next) => {
    try {
      const stelle = await stelleService.erstelleStelle(req.body);
      res.status(201).json(stelle);
    } catch (error) {
      next(error);
    }
  }
);

// PUT /stellen/:id – Stelle aktualisieren (nur intern)
router.put('/:id',
  authentifizieren,
  nurIntern,
  async (req, res, next) => {
    try {
      const stelle = await stelleService.aktualisiereStelle(req.params.id, req.body);
      if (!stelle) {
        return res.status(404).json({ fehler: 'Stelle nicht gefunden' });
      }
      res.status(200).json(stelle);
    } catch (error) {
      next(error);
    }
  }
);

// DELETE /stellen/:id – Stelle loeschen (nur intern)
router.delete('/:id',
  authentifizieren,
  nurIntern,
  async (req, res, next) => {
    try {
      const stelle = await stelleService.loescheStelle(req.params.id);
      if (!stelle) {
        return res.status(404).json({ fehler: 'Stelle nicht gefunden' });
      }
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
