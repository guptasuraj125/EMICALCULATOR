import { useState } from 'react';
import { PageHeading } from '../components/PageHeading';
import { useLoan, useLoanModel } from '../context/LoanContext';
import { formatInr } from '../lib/emi';

export function SchedulePage() {
  const { loan } = useLoan();
  const { summary, schedule } = useLoanModel(loan);
  const [expanded, setExpanded] = useState({ 1: true });
  return <div className="page-stack"><PageHeading eyebrow="PAYMENT BY PAYMENT" title="Repayment schedule" description="See how each payment reduces your balance."/>
    {summary ? <section className="schedule-wrap"><div className="schedule-summary"><div><span>Monthly EMI</span><strong>{formatInr(summary.emi)}</strong></div><div><span>Loan term</span><strong>{summary.years} years</strong></div><div><span>Total interest</span><strong>{formatInr(summary.totalInterest)}</strong></div></div><div className="year-list">{schedule.map(year => <details key={year.year} open={Boolean(expanded[year.year])} onToggle={event => { const open = event.currentTarget.open; setExpanded(previous => ({ ...previous, [year.year]: open })); }}><summary><b className="year-label">Year {year.year}</b><span>EMI {formatInr(year.totalEmiPaid)}</span><span>Principal {formatInr(year.principalPaid)}</span><span>Interest {formatInr(year.interestPaid)}</span><span className="ending-balance">Balance {formatInr(year.closingBalance)}</span></summary><div className="table-scroll"><table><thead><tr><th>Payment</th><th>Opening balance</th><th>Principal</th><th>Interest</th><th>EMI</th><th>Closing balance</th></tr></thead><tbody>{year.months.map(row => <tr key={row.instalment}><td>{row.instalment}</td><td>{formatInr(row.openingBalance)}</td><td>{formatInr(row.principalPaid)}</td><td>{formatInr(row.interestPaid)}</td><td>{formatInr(row.emi)}</td><td>{formatInr(row.closingBalance)}</td></tr>)}</tbody></table></div></details>)}</div></section> : <p className="empty-page">Correct the loan details on the calculator page to view this schedule.</p>}
  </div>;
}
