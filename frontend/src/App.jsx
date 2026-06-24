import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { CurrencyProvider } from './context/CurrencyContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import Layout from './components/layout/Layout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Accounts from './pages/Accounts.jsx';
import Transactions from './pages/Transactions.jsx';
import Transfers from './pages/Transfers.jsx';
import Beneficiaries from './pages/Beneficiaries.jsx';
import Settings from './pages/Settings.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Home from './pages/Home.jsx';

// Composant de protection des routes
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-background dark:bg-background-dark">
      <div className="text-primary text-xl font-bold">Chargement...</div>
    </div>
  );
  
  if (!user) {
    // Rediriger vers login mais sauvegarder la destination
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  
  return children;
}

// Route publique (redirige si déjà connecté)
function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-background dark:bg-background-dark">
      <div className="text-primary text-xl font-bold">Chargement...</div>
    </div>
  );
  
  if (user) {
    return <Navigate to="/app" replace />;
  }
  
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Page d'accueil publique */}
      <Route path="/" element={<Home />} />
      
      {/* Routes auth (redirigent si connecté) */}
      <Route path="/login" element={
        <PublicRoute>
          <Login />
        </PublicRoute>
      } />
      <Route path="/register" element={
        <PublicRoute>
          <Register />
        </PublicRoute>
      } />
      
      {/* Routes protégées sous /app */}
      <Route path="/app" element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      }>
        <Route index element={<Dashboard />} />
        <Route path="comptes" element={<Accounts />} />
        <Route path="transactions" element={<Transactions />} />
        <Route path="transferts" element={<Transfers />} />
        <Route path="beneficiaires" element={<Beneficiaries />} />
        <Route path="parametres" element={<Settings />} />
      </Route>
      
      {/* Redirection par défaut */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CurrencyProvider>
          <AppRoutes />
        </CurrencyProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;