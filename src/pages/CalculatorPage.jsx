import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breakdown } from '../components/Breakdown';
import { LoanFields } from '../components/LoanFields';
import { PageHeading } from '../components/PageHeading';
import { useLoan, useLoanModel } from '../context/LoanContext';
import { formatInr } from '../lib/emi';

export function CalculatorPage() {
  const { loan, setLoan } = useLoan();
  const { summary } = useLoanModel(loan);
  return <div className="page-stack calculator-page">
    <PageHeading eyebrow="A CLEARER VIEW OF YOUR LOAN" title={<>Know your EMI.<br/><span>Plan with clarity.</span></>} description="A simple estimate of your monthly commitment." />
    <section className="calculator-surface" aria-label="Loan EMI calculator">
      <div className="input-column"><div className="panel-heading"><div><p className="eyebrow">LOAN DETAILS</p><h2>Your numbers</h2></div><span>01 / 03</span></div><LoanFields value={loan} onChange={setLoan} prefix="home" /></div>
      <div className="result-column" aria-live="polite">
        {summary ? <><p className="result-caption">MONTHLY EMI</p><p className="hero-emi">{formatInr(summary.emi)}</p><div className="secondary-totals"><div><span>Total interest</span><strong>{formatInr(summary.totalInterest)}</strong></div><div><span>Total repayment</span><strong>{formatInr(summary.totalRepayment)}</strong></div></div><Breakdown summary={summary} compact/><Link className="inline-link" to="/schedule">Explore repayment details <ArrowRight size={16}/></Link></> : <div className="invalid-result"><p className="result-caption">MONTHLY EMI</p><strong>—</strong><p>Check the highlighted loan details.</p></div>}
      </div>
    </section>
    <p className="quiet-note">Estimate only · Fees and lender charges not included</p>
  </div>;
}
