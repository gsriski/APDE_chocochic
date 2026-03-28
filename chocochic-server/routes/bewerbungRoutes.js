/**
 * routes/bewerbungRoutes.js – REST API Routen (API Gateway / Web Tier)
 * 
 * Definiert alle API-Endpunkte gemaess der OpenAPI-Spezifikation
 * aus Aufgabe 4.1. Die Routen delegieren die Geschaeftslogik an den
 * Bewerber Service (Business Tier) und verwenden die Auth-Middleware
 * fuer die Zugriffskontrolle.
 * 
 * Security gemaess YAML-Spec:
 * - GET, POST:     apiKeyAuth ODER bearerAuth (global)
 * - PUT, DELETE:    nur bearerAuth (lokaler Override)
 */

const express = require('express');
const router = express.Router();
const { body, param, query, validationResult } = require('express-validator');
const { authentifizieren, nurIntern } = require('../middleware/authMiddleware');
const bewerbungService = require('../services/bewerbungService');

// ============================================================
// Validierungsregeln (wiederverwendbar)
// ============================================================

/**
 * Validierungsregeln fuer die Erstellung einer neuen Bewerbung.
 * Entspricht dem Schema «BewerbungCreate» in der OpenAPI-Spec.
 */
const bewerbungCreateValidierung = [
  body('stelleId')
    .notEmpty().withMessage('stelleId ist ein Pflichtfeld'),
  body('vorname')
    .notEmpty().withMessage('Vorname ist ein Pflichtfeld')
    .isLength({ max: 100 }).withMessage('Vorname darf maximal 100 Zeichen lang sein'),
  body('nachname')
    .notEmpty().withMessage('Nachname ist ein Pflichtfeld')
    .isLength({ max: 100 }).withMessage('Nachname darf maximal 100 Zeichen lang sein'),
  body('email')
    .notEmpty().withMessage('E-Mail ist ein Pflichtfeld')
    .isEmail().withMessage('Bitte eine gueltige E-Mail-Adresse eingeben'),
  body('telefon').optional().isString(),
  body('lebenslaufUrl').optional().isURL().withMessage('Ungueltige URL fuer Lebenslauf'),
  body('motivationsschreiben').optional().isString(),
  body('linkedinProfilUrl').optional().isURL().withMessage('Ungueltige LinkedIn-URL')
];

/**
 * Validierungsregeln fuer die Aktualisierung einer Bewerbung.
 * Entspricht dem Schema «BewerbungUpdate» in der OpenAPI-Spec.
 */
const bewerbungUpdateValidierung = [
  body('status')
    .optional()
    .isIn(['eingegangen', 'in_pruefung', 'eingeladen', 'abgelehnt', 'angenommen'])
    .withMessage('Ungueltiger Statuswert'),
  body('telefon').optional().isString(),
  body('lebenslaufUrl').optional().isURL().withMessage('Ungueltige URL'),
  body('motivationsschreiben').optional().isString()
];

/**
 * Hilfsfunktion: Prueft Validierungsergebnis und gibt bei
 * Fehlern eine 400-Antwort zurueck.
 */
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

// ============================================================
// GET /bewerbungen – Alle Bewerbungen abrufen
// Security: apiKeyAuth ODER bearerAuth (erbt globale Security)
// ============================================================
router.get('/',
  authentifizieren,
  async (req, res, next) => {
    try {
      // Query-Parameter fuer Filterung und Pagination auslesen
      const { status, limit = 20, offset = 0 } = req.query;
      const filter = status ? { status } : {};

      const ergebnis = await bewerbungService.getAlleBewerbungen(
        filter,
        parseInt(limit),
        parseInt(offset)
      );

      res.status(200).json(ergebnis);
    } catch (error) {
      next(error);
    }
  }
);

// ============================================================
// POST /bewerbungen – Neue Bewerbung einreichen
// Security: apiKeyAuth ODER bearerAuth (erbt globale Security)
// ============================================================
router.post('/',
  authentifizieren,
  bewerbungCreateValidierung,
  validierungPruefen,
  async (req, res, next) => {
    try {
      const bewerbung = await bewerbungService.erstelleBewerbung(req.body);

      res.status(201).json(bewerbung);
    } catch (error) {
      next(error);
    }
  }
);

// ============================================================
// GET /bewerbungen/:id – Einzelne Bewerbung abrufen
// Security: apiKeyAuth ODER bearerAuth (erbt globale Security)
// ============================================================
router.get('/:id',
  authentifizieren,
  async (req, res, next) => {
    try {
      const bewerbung = await bewerbungService.getBewerbungById(req.params.id);

      if (!bewerbung) {
        return res.status(404).json({ fehler: 'Bewerbung nicht gefunden' });
      }

      res.status(200).json(bewerbung);
    } catch (error) {
      next(error);
    }
  }
);

// ============================================================
// PUT /bewerbungen/:id – Bewerbung aktualisieren (nur intern)
// Security: nur bearerAuth (lokaler Override gemaess YAML-Spec)
// ============================================================
router.put('/:id',
  authentifizieren,
  nurIntern, // 403 fuer Partner, da nur JWT-Benutzer berechtigt sind
  bewerbungUpdateValidierung,
  validierungPruefen,
  async (req, res, next) => {
    try {
      const bewerbung = await bewerbungService.aktualisiereBewerbung(
        req.params.id,
        req.body
      );

      if (!bewerbung) {
        return res.status(404).json({ fehler: 'Bewerbung nicht gefunden' });
      }

      res.status(200).json(bewerbung);
    } catch (error) {
      next(error);
    }
  }
);

// ============================================================
// DELETE /bewerbungen/:id – Bewerbung loeschen (nur intern)
// Security: nur bearerAuth (lokaler Override gemaess YAML-Spec)
// ============================================================
router.delete('/:id',
  authentifizieren,
  nurIntern, // 403 fuer Partner, da nur JWT-Benutzer berechtigt sind
  async (req, res, next) => {
    try {
      const bewerbung = await bewerbungService.loescheBewerbung(req.params.id);

      if (!bewerbung) {
        return res.status(404).json({ fehler: 'Bewerbung nicht gefunden' });
      }

      // 204 No Content – Bewerbung erfolgreich geloescht
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
);

// ============================================================
// POST /auth/login – Login-Endpunkt fuer interne Benutzer
// (Hilfsendpunkt – nicht in der Partner-API-Spec, aber notwendig
//  fuer die JWT-Token-Generierung beim Testen)
// ============================================================
const { tokenGenerieren } = require('../middleware/authMiddleware');

router.post('/auth/login', (req, res) => {
  const { benutzername, passwort } = req.body;

  // Vereinfachte Authentifizierung fuer den Prototyp
  // In der Produktionsumgebung wuerde hier eine DB-Abfrage erfolgen
  if (benutzername === 'hr-admin' && passwort === 'chocochic2026') {
    const token = tokenGenerieren({
      id: 'hr-001',
      name: 'HR Administrator',
      rolle: 'sachbearbeiter'
    });

    return res.status(200).json({
      nachricht: 'Login erfolgreich',
      token: token,
      benutzer: {
        id: 'hr-001',
        name: 'HR Administrator',
        rolle: 'sachbearbeiter'
      }
    });
  }

  res.status(401).json({ fehler: 'Ungueltige Anmeldedaten' });
});

module.exports = router;
