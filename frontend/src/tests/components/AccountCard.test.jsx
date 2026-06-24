import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CurrencyProvider } from '../../context/CurrencyContext.jsx';

describe('Account Components', () => {
  it('currency context renders', () => {
    render(
      <CurrencyProvider>
        <div>Test</div>
      </CurrencyProvider>
    );
    expect(screen.getByText('Test')).toBeInTheDocument();
  });
});