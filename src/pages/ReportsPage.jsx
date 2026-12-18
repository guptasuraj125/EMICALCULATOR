import { useState } from 'react';
import { Printer, Share2 } from 'lucide-react';
import { Breakdown } from '../components/Breakdown';
import { PageHeading } from '../components/PageHeading';
import { useLoan, useLoanModel } from '../context/LoanContext';
import { formatInr, formatPercent } from '../lib/emi';

export function ReportsPage() {
  const { loan } = useLoan();
  const { summary } = useLoanModel(loan);
  const [feedback, setFeedback] = useState('');
  async function shareSummary() {
    if (!summary) return;
    const report = `LoanLens estimate\nLoan amount: ${formatInr(summary.amount)}\nRate: ${formatPercent(summary.rate)} p.a.\nTenure: ${summary.years} years\nMonthly EMI: ${formatInr(summary.emi)}\nTotal interest: ${formatInr(summary.totalInterest)}\nTotal repayment: ${formatInr(summary.totalRepayment)}\n${window.location.href}`;
    try {
      if (navigator.share) { await navigator.share({ title: 'LoanLens loan summary', text: report }); setFeedback('Summary shared.'); }
      else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(report); setFeedback('Summary copied.'); }
      else setFeedback('Sharing is not available in this browser.');
    } catch (error) { setFeedback(error.name === 'AbortError' ? 'Sharing cancelled.' : 'Could not share. Try again.'); }
  }
  return <div className="page-stack"><PageHeading eyebrow="SAVE OR SHARE" title="Your loan report" description="A clear snapshot of this estimate."/>
    {summary ? <><section className="report-sheet"><div className="report-title"><div><p className="eyebrow">LOANLENS ESTIMATE</p><h2>Loan summary</h2></div><span>{new Date().toLocaleDateString('en-IN')}</span></div><div className="report-primary"><span>Monthly EMI</span><strong>{formatInr(summary.emi)}</strong></div><dl className="report-facts"><div><dt>Loan amount</dt><dd>{formatInr(summary.amount)}</dd></div><div><dt>Interest rate</dt><dd>{formatPercent(summary.rate)} p.a.</dd></div><div><dt>Tenure</dt><dd>{summary.years} years</dd></div><div><dt>Total interest</dt><dd>{formatInr(summary.totalInterest)}</dd></div><div><dt>Total repayment</dt><dd>{formatInr(summary.totalRepayment)}</dd></div></dl><Breakdown summary={summary}/><p className="report-disclaimer">Planning estimate only. Actual lender terms and totals may vary.</p></section>
      <div className="report-actions"><button className="button-secondary" onClick={() => window.print()}><Printer size={17}/> Print report</button><button className="button-primary" onClick={shareSummary}><Share2 size={17}/> Share summary</button><p role="status" className="action-feedback">{feedback}</p></div>
      <section className="explanations"><p className="eyebrow">ASSUMPTIONS & LIMITATIONS</p><h2>Read before relying on this estimate</h2><ul><li>Fixed annual interest rate, applied monthly to the reducing balance.</li><li>Monthly interest is based on the opening outstanding principal.</li><li>Processing fees, insurance, taxes and lender charges are excluded.</li><li>Display rounding and lender payment timing can change actual totals.</li><li>This estimate is not a loan offer or financial advice.</li></ul></section>
      <section className="print-only-report"><h1>LoanLens — Loan summary</h1><p>Report date: {new Date().toLocaleDateString('en-IN')}</p><p>Loan amount: {formatInr(summary.amount)}</p><p>Interest rate: {formatPercent(summary.rate)} p.a.</p><p>Tenure: {summary.years} years</p><p>Monthly EMI: {formatInr(summary.emi)}</p><p>Total interest: {formatInr(summary.totalInterest)}</p><p>Total repayment: {formatInr(summary.totalRepayment)}</p><p>Principal: {formatInr(summary.amount)} ({formatPercent(summary.principalPercent)}) · Interest: {formatInr(summary.totalInterest)} ({formatPercent(summary.interestPercent)})</p><p>Assumptions: Fixed annual rate, monthly reducing balance; fees, insurance and lender charges excluded.</p></section>
    </> : <p className="empty-page">Enter valid loan details to prepare a report.</p>}
  </div>;
}
