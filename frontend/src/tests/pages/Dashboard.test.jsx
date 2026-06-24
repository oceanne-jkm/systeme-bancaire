import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../../context/AuthContext.jsx';
import { CurrencyProvider } from '../../context/CurrencyContext.jsx';
import { ThemeProvider } from '../../context/ThemeContext.jsx';
import Dashboard from '../../pages/Dashboard.jsx';

vi.mock('../../services/api.js', () => ({
  default: {
    get: vi.fn(() => Promise.resolve({ data: [] })),
    defaults: { headers: { common: {} } }
  }
}));

describe('Dashboard', () => {
  it('renders dashboard title', () => {
    render(
      <BrowserRouter>
        <ThemeProvider>
          <AuthProvider>
            <CurrencyProvider>
              <Dashboard />
            </CurrencyProvider>
          </AuthProvider>
        </ThemeProvider>
      </BrowserRouter>
    );
    
    expect(screen.getByText(/Bienvenue/)).toBeInTheDocument();
  });
});