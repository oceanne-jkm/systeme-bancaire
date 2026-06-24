import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Wallet, 
  ArrowLeftRight, 
  History, 
  Users, 
  Settings, 
  LogOut,
  Landmark
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
// import { useTranslation } from 'react-i18next'; ← SUPPRIMÉ

const menuItems = [
  { path: '/app', icon: LayoutDashboard, label: 'Tableau de bord' },
  { path: '/app/comptes', icon: Wallet, label: 'Mes comptes' },
  { path: '/app/transactions', icon: History, label: 'Transactions' },
  { path: '/app/transferts', icon: ArrowLeftRight, label: 'Transferts' },
  { path: '/app/beneficiaires', icon: Users, label: 'Bénéficiaires' },
  { path: '/app/parametres', icon: Settings, label: 'Paramètres' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  // const { t } = useTranslation(); ← SUPPRIMÉ
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="w-64 bg-white h-screen fixed left-0 top-0 border-r border-gray-100 flex flex-col">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
          <Landmark className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="font-bold text-lg text-text-primary">Système</h1>
          <p className="text-sm text-primary font-medium">Bancaire</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/app'}
            className={({ isActive }) => 
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center gap-3 mb-4 px-3">
          <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
            <span className="text-primary font-bold text-sm">
              {user?.full_name?.charAt(0) || 'U'}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.full_name || 'Utilisateur'}</p>
            <p className="text-xs text-text-secondary truncate">{user?.email}</p>
          </div>
        </div>
        <button 
          onClick={handleLogout}
          className="sidebar-link w-full text-danger hover:text-danger hover:bg-danger/5"
        >
          <LogOut className="w-5 h-5" />
          <span>Déconnexion</span>
        </button>
      </div>
    </aside>
  );
}