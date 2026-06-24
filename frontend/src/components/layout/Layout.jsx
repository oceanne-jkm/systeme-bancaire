import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Sidebar from './Sidebar.jsx';
import Header from './Header.jsx';

const pageTitles = {
  '/app': 'Tableau de Bord',
  '/app/comptes': 'Mes Comptes',
  '/app/transactions': 'Transactions',
  '/app/transferts': 'Transferts',
  '/app/beneficiaires': 'Bénéficiaires',
  '/app/parametres': 'Paramètres'
};

export default function Layout() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background dark:bg-background-dark">
        <div className="text-primary text-xl font-bold">Chargement...</div>
      </div>
    );
  }

  if (!user) return null;

  const title = pageTitles[location.pathname] || 'Système Bancaire';

  return (
    <div className="flex min-h-screen bg-background dark:bg-background-dark transition-colors duration-300">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Header title={title} />
        <main className="p-8">
          <Outlet />  {/* ← CECI REND LES ROUTES ENFANTS (Dashboard, Accounts...) */}
        </main>
      </div>
    </div>
  );
}