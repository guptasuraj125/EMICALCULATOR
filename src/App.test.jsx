import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';

afterEach(() => { window.history.pushState({}, '', '/'); });

describe('LoanLens pages', () => {
  it('calculates on the home page and synchronizes sliders and presets', () => {
    render(<App />);
    expect(document.querySelector('.hero-emi')).toHaveTextContent('₹21,696');
    fireEvent.change(screen.getByLabelText('Loan amount slider'), { target: { value: '3000000' } });
    expect(screen.getByLabelText('Loan amount')).toHaveValue('3000000');
    fireEvent.click(screen.getByRole('button', { name: '₹5L' }));
    expect(document.querySelector('.hero-emi')).toHaveTextContent('₹4,339');
  });

  it('preserves the five crore amount while capping the slider at one crore', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Loan amount'), { target: { value: '30000000' } });
    expect(screen.getByLabelText('Loan amount')).toHaveValue('30000000');
    expect(screen.getByLabelText('Loan amount slider')).toHaveValue('10000000');
    expect(screen.getByText(/Slider ends at ₹1 crore/)).toBeInTheDocument();
  });

  it('shows validation and carries the calculator state to the schedule page', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Loan amount'), { target: { value: '-1' } });
    expect(screen.getByRole('alert')).toHaveTextContent('Loan amount must be');
    fireEvent.change(screen.getByLabelText('Loan amount'), { target: { value: '2500000' } });
    fireEvent.click(screen.getByRole('link', { name: 'Schedule' }));
    expect(screen.getByRole('heading', { name: 'Repayment schedule' })).toBeInTheDocument();
    expect(screen.getByText('Year 1')).toBeInTheDocument();
    expect(document.querySelector('.table-scroll')).toBeInTheDocument();
  });

  it('expands one schedule year and expands or collapses all years accessibly', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('link', { name: 'Schedule' }));
    const yearTwo = document.querySelector('[aria-controls="year-payments-2"]');
    expect(yearTwo).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(yearTwo);
    expect(yearTwo).toHaveAttribute('aria-expanded', 'true');
    expect(document.querySelector('#year-payments-2')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Expand all years' }));
    expect(screen.getByRole('button', { name: 'Collapse all years' })).toBeInTheDocument();
    expect(document.querySelectorAll('.year-accordion[aria-expanded="true"]')).toHaveLength(20);
    fireEvent.click(screen.getByRole('button', { name: 'Collapse all years' }));
    expect(document.querySelectorAll('.year-accordion[aria-expanded="true"]')).toHaveLength(0);
  });

  it('compares independent scenarios and updates B minus A', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('link', { name: 'Compare' }));
    fireEvent.change(document.querySelector('#compare-b-amount'), { target: { value: '3000000' } });
    expect(document.querySelector('#compare-a-amount')).toHaveValue('2500000');
    expect(document.querySelector('.comparison-table')).toHaveTextContent('+₹5,00,000');
    expect(screen.getByText('B − A')).toBeInTheDocument();
  });

  it('prints the report and uses clipboard sharing when native share is unavailable', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    Object.defineProperty(navigator, 'share', { configurable: true, value: undefined });
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: vi.fn().mockResolvedValue() } });
    render(<App />);
    fireEvent.click(screen.getByRole('link', { name: 'Reports' }));
    fireEvent.click(screen.getByRole('button', { name: /Print report/ }));
    expect(print).toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /Share summary/ }));
    expect(await screen.findByRole('status')).toHaveTextContent('Summary copied');
  });

  it('uses native sharing when available', async () => {
    Object.defineProperty(navigator, 'share', { configurable: true, value: vi.fn().mockResolvedValue() });
    render(<App />);
    fireEvent.click(screen.getByRole('link', { name: 'Reports' }));
    fireEvent.click(screen.getByRole('button', { name: /Share summary/ }));
    expect(navigator.share).toHaveBeenCalledWith(expect.objectContaining({ title: 'LoanLens loan summary' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Summary shared');
  });

  it('provides mobile navigation toggle and active route state', () => {
    render(<App />);
    const menu = screen.getByRole('button', { name: 'Open navigation' });
    fireEvent.click(menu);
    expect(screen.getByRole('button', { name: 'Close navigation' })).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(screen.getByRole('link', { name: 'Insights' }));
    expect(screen.getByRole('link', { name: 'Insights' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Open navigation' })).toHaveAttribute('aria-expanded', 'false');
  });
});
