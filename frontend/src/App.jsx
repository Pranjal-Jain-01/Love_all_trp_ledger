// Main App Component
// Entry point with providers and routing

import { AuthProvider } from './context/AuthContext';
import { OrganisationProvider } from './context/OrganisationContext';
import { routes } from './routes';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <OrganisationProvider>
        <div className="app">
          <Routes />
        </div>
      </OrganisationProvider>
    </AuthProvider>
  );
}

// Routes component - lazy load pages for code splitting
function Routes() {
  // In a real app, you would use React Router here
  // For now, rendering a placeholder
  return (
    <main className="app-main">
      <div className="app-placeholder">
        <h1>Love All TRP Ledger</h1>
        <p>Frontend structure initialized</p>
        <nav className="route-links">
          <h2>Available Routes:</h2>
          <ul>
            {Object.entries(routes).flatMap(([category, categoryRoutes]) =>
              Object.entries(categoryRoutes).map(([name, path]) => (
                <li key={`${category}.${name}`}>
                  <code>{path}</code> - {category}.{name}
                </li>
              ))
            )}
          </ul>
        </nav>
      </div>
    </main>
  );
}

export default App;