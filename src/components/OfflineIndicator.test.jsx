import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { OfflineIndicator } from './OfflineIndicator';

describe('OfflineIndicator', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: true,
    });
  });

  it('renders nothing when navigator is online', () => {
    const { container } = render(<OfflineIndicator />);
    expect(container.firstChild).toBeNull();
  });

  it('renders the banner when offline event fires', () => {
    render(<OfflineIndicator />);
    expect(screen.queryByText(/Working Offline/i)).not.toBeInTheDocument();

    act(() => {
      window.dispatchEvent(new Event('offline'));
    });

    expect(screen.getByText(/Working Offline/i)).toBeInTheDocument();
  });

  it('hides the banner when online event fires', () => {
    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: false,
    });

    render(<OfflineIndicator />);
    expect(screen.getByText(/Working Offline/i)).toBeInTheDocument();

    act(() => {
      window.dispatchEvent(new Event('online'));
    });

    expect(screen.queryByText(/Working Offline/i)).not.toBeInTheDocument();
  });

  it('dismisses when close button is clicked', () => {
    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: false,
    });

    render(<OfflineIndicator />);
    const dismissButton = screen.getByRole('button', { name: /Dismiss offline banner/i });
    fireEvent.click(dismissButton);

    expect(screen.queryByText(/Working Offline/i)).not.toBeInTheDocument();
  });
});
