import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Login from '../../pages/Login.jsx';

// Mock AuthContext
vi.mock('../../context/AuthContext.jsx', () => ({
  useAuth: () => ({
    user: null,
    login: vi.fn(),
    logout: vi.fn(),
    loading: false,
    error: null
  }),
  AuthProvider: ({ children }) => children
}));

// Mock API
vi.mock('../../services/api.js', () => ({
  default: {
    post: vi.fn(() => Promise.reject({ response: { data: { error: 'Erreur de connexion' } } })),
    get: vi.fn(),
    defaults: { headers: { common: {} } }
  }
}));

describe('LoginForm', () => {
  it('renders login form', () => {
    render(
      <BrowserRouter>
        <Login />
      </BrowserRouter>
    );
    
    expect(screen.getByText('Connectez-vous à votre compte')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('votre@email.com')).toBeInTheDocument();
    expect(screen.getByText('Se connecter')).toBeInTheDocument();
  });

  it('toggles password visibility', () => {
    render(
      <BrowserRouter>
        <Login />
      </BrowserRouter>
    );
    
    const passwordInput = screen.getByPlaceholderText('••••••••');
    expect(passwordInput.type).toBe('password');
    
    const toggleBtn = screen.getAllByRole('button')[0];
    fireEvent.click(toggleBtn);
    
    expect(passwordInput.type).toBe('text');
  });
});