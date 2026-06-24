import { useState, useEffect } from 'react';
import { Save, Lock, Globe, Moon, Bell, Mail, MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCurrency } from '../context/CurrencyContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
// import { useTranslation } from 'react-i18next'; ← SUPPRIMÉ
import api from '../services/api.js';

export default function Settings() {
  const { user, refreshUser } = useAuth();
  const { currency, setCurrency, CURRENCIES } = useCurrency();
  const { darkMode, toggleDarkMode } = useTheme();
  // const { t, i18n } = useTranslation(); ← SUPPRIMÉ
  
  const [profile, setProfile] = useState({ full_name: '', email: '', phone: '' });
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [prefs, setPrefs] = useState({
    notifications: true,
    emailNotif: true,
    smsNotif: false,
    twoFactor: false
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setProfile({
        full_name: user.full_name || '',
        email: user.email || '',
        phone: user.phone || ''
      });
      setPrefs({
        notifications: !!user.notifications,
        emailNotif: !!user.email_notifications,
        smsNotif: !!user.sms_notifications,
        twoFactor: !!user.two_factor
      });
    }
  }, [user]);

  const saveProfile = async () => {
    setLoading(true);
    try {
      await api.put('/parametres/profile', profile);
      await refreshUser();
      alert('Profil mis à jour');
    } catch (err) {
      alert(err.response?.data?.error);
    } finally {
      setLoading(false);
    }
  };

  const changePassword = async () => {
    if (passwords.new !== passwords.confirm) {
      alert('Les mots de passe ne correspondent pas');
      return;
    }
    try {
      await api.put('/parametres/password', {
        current_password: passwords.current,
        new_password: passwords.new
      });
      alert('Mot de passe modifié');
      setPasswords({ current: '', new: '', confirm: '' });
    } catch (err) {
      alert(err.response?.data?.error);
    }
  };

  const savePreferences = async () => {
    try {
      await api.put('/parametres/preferences', {
        currency_preference: currency,
        dark_mode: darkMode,
        notifications: prefs.notifications,
        email_notifications: prefs.emailNotif,
        sms_notifications: prefs.smsNotif
      });
      alert('Préférences sauvegardées');
    } catch (err) {
      alert(err.response?.data?.error);
    }
  };

  const Toggle = ({ checked, onChange, label, icon: Icon }) => (
    <div className="flex items-center justify-between py-3">
      <div className="flex items-center gap-3">
        <Icon className="w-5 h-5 text-text-secondary" />
        <span className="text-text-primary">{label}</span>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`w-12 h-6 rounded-full transition-colors relative ${
          checked ? 'bg-primary' : 'bg-gray-300'
        }`}
      >
        <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-0.5'
        }`} />
      </button>
    </div>
  );

  return (
    <div className="max-w-3xl space-y-6">
      {/* Profile */}
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
            <Save className="w-5 h-5 text-primary" />
          </div>
          <h3 className="text-lg font-bold text-text-primary">Profil</h3>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">Nom d'utilisateur</label>
            <input value={user?.username || ''} disabled className="input-field bg-gray-50" />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">Nom complet</label>
            <input value={profile.full_name} onChange={e => setProfile({...profile, full_name: e.target.value})} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">Email</label>
            <input type="email" value={profile.email} onChange={e => setProfile({...profile, email: e.target.value})} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">Téléphone</label>
            <input value={profile.phone} onChange={e => setProfile({...profile, phone: e.target.value})} className="input-field" />
          </div>
        </div>
        
        <button onClick={saveProfile} disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
          <Save className="w-4 h-4" /> Sauvegarder le profil
        </button>
      </div>

      {/* Security */}
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
            <Lock className="w-5 h-5 text-primary" />
          </div>
          <h3 className="text-lg font-bold text-text-primary">Sécurité</h3>
        </div>
        
        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">Mot de passe actuel</label>
            <input type="password" value={passwords.current} onChange={e => setPasswords({...passwords, current: e.target.value})} className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">Nouveau</label>
              <input type="password" value={passwords.new} onChange={e => setPasswords({...passwords, new: e.target.value})} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">Confirmer</label>
              <input type="password" value={passwords.confirm} onChange={e => setPasswords({...passwords, confirm: e.target.value})} className="input-field" />
            </div>
          </div>
        </div>
        
        <button onClick={changePassword} className="btn-primary w-full flex items-center justify-center gap-2">
          <Lock className="w-4 h-4" /> Changer le mot de passe
        </button>
      </div>

      {/* Preferences */}
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
            <Globe className="w-5 h-5 text-primary" />
          </div>
          <h3 className="text-lg font-bold text-text-primary">Préférences</h3>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">Langue</label>
            <select className="input-field">
              <option>Français</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">Devise</label>
            <select value={currency} onChange={e => setCurrency(e.target.value)} className="input-field">
              {Object.entries(CURRENCIES).map(([code, info]) => (
                <option key={code} value={code}>{info.name} ({info.symbol})</option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2 mb-6">
          <Toggle checked={darkMode} onChange={toggleDarkMode} label="Mode sombre" icon={Moon} />
          <Toggle checked={prefs.notifications} onChange={v => setPrefs({...prefs, notifications: v})} label="Notifications" icon={Bell} />
          <Toggle checked={prefs.emailNotif} onChange={v => setPrefs({...prefs, emailNotif: v})} label="Notifications par email" icon={Mail} />
          <Toggle checked={prefs.smsNotif} onChange={v => setPrefs({...prefs, smsNotif: v})} label="Notifications SMS" icon={MessageSquare} />
          <Toggle checked={prefs.twoFactor} onChange={v => setPrefs({...prefs, twoFactor: v})} label="Authentification à deux facteurs" icon={Lock} />
        </div>
        
        <button onClick={savePreferences} className="btn-primary w-full flex items-center justify-center gap-2">
          <Save className="w-4 h-4" /> Sauvegarder les préférences
        </button>
      </div>
    </div>
  );
}