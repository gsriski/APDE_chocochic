/**
 * vite.config.js – Build-Tool Konfiguration
 * 
 * Vite wird als Build-Tool fuer das React-Projekt verwendet
 * (gemaess Technologie-Stack in Aufgabe 4.1).
 * 
 * Der Proxy leitet API-Anfragen an den Express-Server weiter,
 * um CORS-Probleme waehrend der Entwicklung zu vermeiden.
 */

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Alle Anfragen an /api werden an den Express-Server weitergeleitet
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true
      }
    }
  }
});
