import { Bell, Search, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.jsx';
// import { useTranslation } from 'react-i18next'; ← SUPPRIMÉ

export default function Header({ title }) {
  const { darkMode, toggleDarkMode } = useTheme();
  // const { t } = useTranslation(); ← SUPPRIMÉ

  return (
    <header className="bg-white border-b border-gray-100 px-8 py-4 flex items-center justify-between">
      <h2 className="text-2xl font-bold text-text-primary">{title}</h2>
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleDarkMode}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          title={darkMode ? 'Mode clair' : 'Mode sombre'}
        >
          {darkMode ? (
            <Sun className="w-5 h-5 text-yellow-500" />
          ) : (
            <Moon className="w-5 h-5 text-text-secondary" />
          )}
        </button>
        
        <div className="relative">
          <Search className="w-5 h-5 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            placeholder="Rechercher..."
            className="input-field pl-10 w-64"
          />
        </div>
        <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors">
          <Bell className="w-5 h-5 text-text-secondary" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-danger rounded-full"></span>
        </button>
      </div>
    </header>
  );
}