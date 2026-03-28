/**
 * App.jsx – Haupt-Applikation mit Sidebar-Layout (Client-Tier)
 * 
 * Implementiert die Komponente «React Router» aus dem Paketdiagramm.
 * Das Layout folgt dem Wireframe: Sidebar links, Top-Bar oben,
 * Content-Bereich rechts.
 */

import { BrowserRouter, Routes, Route, Navigate, NavLink, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import BewerbungListe from './components/BewerbungListe';
import BewerbungDetail from './components/BewerbungDetail';
import StellenUebersicht from './components/StellenUebersicht';
import Gespraechsplanung from './components/Gespraechsplanung';

/**
 * Geschuetzte Route: Leitet nicht angemeldete Benutzer
 * zur Login-Seite weiter (Route Guard / Auth-Modul).
 */
const GeschuetzteRoute = ({ children }) => {
  const { istAngemeldet, laedt } = useAuth();

  if (laedt) {
    return <div className="text-center mt-5"><div className="spinner-border" /></div>;
  }

  return istAngemeldet ? children : <Navigate to="/login" />;
};

/**
 * Seitentitel aus dem aktuellen Pfad ableiten.
 */
const seitenTitel = (pfad) => {
  const titel = {
    '/': 'Dashboard',
    '/bewerbungen': 'Bewerbungen',
    '/stellen': 'Stelleninserate',
    '/gespraeche': 'Gesprächsplanung',
    '/einstellungen': 'Einstellungen'
  };
  if (pfad.startsWith('/bewerbung/')) {
    return 'Bewerbungsdetail';
  }
  return titel[pfad] || 'ChocoChic';
};

/**
 * Sidebar-Navigation gemaess Wireframe.
 */
const Sidebar = () => {
  const { abmelden } = useAuth();

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h5>ChocoChic</h5>
        <h4>Backoffice</h4>
      </div>

      <ul className="sidebar-nav">
        <li><NavLink to="/" end>Dashboard</NavLink></li>
        <li><NavLink to="/bewerbungen">Bewerbungen</NavLink></li>
        <li><NavLink to="/stellen">Stellen</NavLink></li>
        <li><NavLink to="/gespraeche">Gespräche</NavLink></li>
        <li><NavLink to="/einstellungen">Einstellungen</NavLink></li>
      </ul>

      <div style={{ marginTop: 'auto', padding: '16px' }}>
        <button className="btn btn-outline-secondary btn-sm w-100" onClick={abmelden}>
          Abmelden
        </button>
      </div>
    </aside>
  );
};

/**
 * Top-Bar gemaess Wireframe: Seitentitel links, Benutzerinfos rechts.
 */
const TopBar = () => {
  const { benutzer } = useAuth();
  const location = useLocation();

  return (
    <header className="top-bar">
      <h4>{seitenTitel(location.pathname)}</h4>
      <div className="user-info">
        <span>
          <div className="user-name">{benutzer?.name || 'Benutzer'}</div>
          <div className="user-role">{benutzer?.rolle || 'Sachbearbeiter'}</div>
        </span>
        <div className="user-avatar">👤</div>
      </div>
    </header>
  );
};

/**
 * Layout-Komponente: Sidebar + Top-Bar + Content gemaess Wireframe.
 */
const Layout = ({ children }) => (
  <div className="app-layout">
    <Sidebar />
    <div className="main-area">
      <TopBar />
      <div className="content">
        {children}
      </div>
    </div>
  </div>
);

/**
 * App-Komponente: Definiert alle Routen der SPA.
 */
const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route path="/" element={
            <GeschuetzteRoute><Layout><Dashboard /></Layout></GeschuetzteRoute>
          } />
          <Route path="/bewerbungen" element={
            <GeschuetzteRoute><Layout><BewerbungListe /></Layout></GeschuetzteRoute>
          } />
          <Route path="/bewerbung/:id" element={
            <GeschuetzteRoute><Layout><BewerbungDetail /></Layout></GeschuetzteRoute>
          } />
          <Route path="/gespraeche" element={
            <GeschuetzteRoute><Layout><Gespraechsplanung /></Layout></GeschuetzteRoute>
          } />
          <Route path="/stellen" element={
            <GeschuetzteRoute><Layout><StellenUebersicht /></Layout></GeschuetzteRoute>
          } />
          <Route path="/einstellungen" element={
            <GeschuetzteRoute>
              <Layout>
                <h2>Einstellungen</h2>
                <p className="text-muted">In einem zukünftigen Release verfügbar.</p>
              </Layout>
            </GeschuetzteRoute>
          } />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
