import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from './App';

describe('LoanLens interface', () => {
  it('shows a live estimate and updates with presets', () => {
    render(<App />);
    expect(document.querySelector('.emi-value')).toHaveTextContent('₹21,696');
    fireEvent.click(screen.getByRole('button', { name:'₹5 lakh' }));
    expect(document.querySelector('.emi-value')).toHaveTextContent('₹4,339');
  });
  it('shows validation, schedule and an independent comparison', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Loan amount'), { target:{value:'-1'} });
    expect(screen.getAllByRole('alert')[0]).toHaveTextContent('Loan amount must be');
    fireEvent.change(screen.getByLabelText('Loan amount'), { target:{value:'2500000'} });
    fireEvent.click(screen.getByRole('button', { name:/Compare with another loan/ }));
    expect(screen.getByText('Scenario B')).toBeInTheDocument();
    expect(document.querySelector('.table-scroll')).toBeInTheDocument();
    expect(screen.getAllByText('Opening balance').length).toBeGreaterThan(0);
  });
  it('calls print and supports clipboard sharing', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(()=>{});
    Object.defineProperty(navigator, 'share', { configurable:true, value:undefined });
    Object.defineProperty(navigator, 'clipboard', { configurable:true, value:{writeText:vi.fn().mockResolvedValue()} });
    render(<App />);
    fireEvent.click(document.querySelector('.action-buttons button'));
    expect(print).toHaveBeenCalled();
    fireEvent.click(document.querySelector('.action-buttons button:last-child'));
    expect(await screen.findByRole('status')).toHaveTextContent('copied to clipboard');
  });
});
