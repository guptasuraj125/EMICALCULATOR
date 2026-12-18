import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { PageHeading } from '../components/PageHeading';
import { useLoan, useLoanModel } from '../context/LoanContext';
import { formatInr } from '../lib/emi';

export function SchedulePage() {
  const { loan } = useLoan();
  const { summary, schedule } = useLoanModel(loan, { withSchedule: true });
  const [expanded, setExpanded] = useState({ 1: true });
  const allExpanded = schedule.length > 0 && schedule.every(year => expanded[year.year]);
  const toggleYear = year => setExpanded(previous => ({ ...previous, [year]: !previous[year] }));
  const toggleAll = () => setExpanded(Object.fromEntries(schedule.map(year => [year.year, !allExpanded])));
  return <div className="page-stack"><PageHeading eyebrow="PAYMENT BY PAYMENT" title="Repayment schedule" description="See how each payment reduces your balance."/>
    {summary ? <section className="schedule-wrap"><div className="schedule-summary"><div><span>Monthly EMI</span><strong>{formatInr(summary.emi)}</strong></div><div><span>Loan term</span><strong>{summary.years} years</strong></div><div><span>Total interest</span><strong>{formatInr(summary.totalInterest)}</strong></div></div><div className="schedule-controls"><p>Choose a year to see its monthly payments.</p><button type="button" onClick={toggleAll}>{allExpanded ? 'Collapse all years' : 'Expand all years'}</button></div><div className="year-list">{schedule.map(year => <section className="year-item" key={year.year}><button type="button" className="year-accordion" aria-expanded={Boolean(expanded[year.year])} aria-controls={`year-payments-${year.year}`} onClick={() => toggleYear(year.year)}><span className="year-accordion-title"><ChevronDown size={16} aria-hidden="true"/><b>Year {year.year}</b></span><span><small>EMI paid</small>{formatInr(year.totalEmiPaid)}</span><span><small>Principal</small>{formatInr(year.principalPaid)}</span><span><small>Interest</small>{formatInr(year.interestPaid)}</span><span className="ending-balance"><small>Balance</small>{formatInr(year.closingBalance)}</span></button>{expanded[year.year] && <div className="table-scroll" id={`year-payments-${year.year}`}><table><caption className="sr-only">Monthly payments for year {year.year}</caption><thead><tr><th scope="col">Payment</th><th scope="col">Opening balance</th><th scope="col">Principal</th><th scope="col">Interest</th><th scope="col">EMI</th><th scope="col">Closing balance</th></tr></thead><tbody>{year.months.map(row => <tr key={row.instalment}><th scope="row">Month {row.instalment}</th><td>{formatInr(row.openingBalance)}</td><td>{formatInr(row.principalPaid)}</td><td>{formatInr(row.interestPaid)}</td><td>{formatInr(row.emi)}</td><td>{formatInr(row.closingBalance)}</td></tr>)}</tbody></table></div>}</section>)}</div></section> : <p className="empty-page">Correct the loan details on the calculator page to view this schedule.</p>}
  </div>;
}
