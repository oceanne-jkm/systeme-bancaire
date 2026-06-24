import { Link } from 'react-router-dom';
import { Landmark, Shield, Zap, Globe, ChevronRight, Wallet, TrendingUp, Users } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';

export default function Home() {
  const { darkMode } = useTheme();

  return (
    <div className="min-h-screen bg-background dark:bg-background-dark transition-colors duration-300">
      {/* Navigation */}
      <nav className="px-6 py-4 flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <Landmark className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-text-primary dark:text-text-primary-dark">Système Bancaire</span>
        </div>
        <div className="flex items-center gap-4">
          <Link 
            to="/login" 
            className="text-text-primary dark:text-text-primary-dark font-medium hover:text-primary transition-colors"
          >
            Connexion
          </Link>
          <Link 
            to="/register" 
            className="btn-primary"
          >
            S'inscrire
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 text-center">
        <h1 className="text-5xl font-bold text-text-primary dark:text-text-primary-dark mb-6 leading-tight">
          Votre banque, <span className="text-primary">simplifiée</span>
        </h1>
        <p className="text-xl text-text-secondary dark:text-text-secondary-dark mb-10 max-w-2xl mx-auto">
          Gérez vos comptes, effectuez des transactions et suivez vos finances en temps réel. 
          Une expérience bancaire moderne et sécurisée.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link to="/register" className="btn-primary text-lg px-8 py-4">
            Commencer gratuitement <ChevronRight className="w-5 h-5" />
          </Link>
          <Link to="/login" className="btn-secondary text-lg px-8 py-4">
            Se connecter
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="card text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Zap className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-bold text-text-primary dark:text-text-primary-dark mb-2">Transactions instantanées</h3>
            <p className="text-text-secondary dark:text-text-secondary-dark">
              Effectuez des dépôts, retraits et transferts en quelques clics.
            </p>
          </div>

          <div className="card text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Wallet className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-bold text-text-primary dark:text-text-primary-dark mb-2">Multi-comptes</h3>
            <p className="text-text-secondary dark:text-text-secondary-dark">
              Courant, épargne, professionnel, joint et devise étrangère.
            </p>
          </div>

          <div className="card text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Globe className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-bold text-text-primary dark:text-text-primary-dark mb-2">Multi-devises</h3>
            <p className="text-text-secondary dark:text-text-secondary-dark">
              Gérez vos comptes en FCFA, EUR, USD ou GBP avec conversion automatique.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="card bg-primary text-white">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <p className="text-4xl font-bold mb-2">5</p>
              <p className="text-white/80">Types de comptes</p>
            </div>
            <div>
              <p className="text-4xl font-bold mb-2">4</p>
              <p className="text-white/80">Devises supportées</p>
            </div>
            <div>
              <p className="text-4xl font-bold mb-2">100%</p>
              <p className="text-white/80">Sécurisé</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-6 py-16 text-center">
        <h2 className="text-3xl font-bold text-text-primary dark:text-text-primary-dark mb-4">
          Prêt à commencer ?
        </h2>
        <p className="text-text-secondary dark:text-text-secondary-dark mb-8 max-w-xl mx-auto">
          Créez votre compte en quelques minutes et accédez à toutes les fonctionnalités de notre système bancaire.
        </p>
        <Link to="/register" className="btn-primary text-lg px-8 py-4">
          Créer un compte gratuit
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 dark:border-gray-700 mt-20 py-8 text-center">
        <p className="text-text-secondary dark:text-text-secondary-dark">
          © 2026 Système Bancaire. Tous droits réservés.
        </p>
      </footer>
    </div>
  );
}