/**
 * main.jsx – Einstiegspunkt der React-Applikation
 * 
 * Bindet die React-App in das DOM ein und laedt
 * Bootstrap fuer das Responsive Design.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
