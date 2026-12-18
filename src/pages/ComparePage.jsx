import { PageHeading } from '../components/PageHeading';
import { LoanFields } from '../components/LoanFields';
import { useLoan, useLoanModel } from '../context/LoanContext';
import { compareScenarios, formatInr, formatPercent } from '../lib/emi';

export function ComparePage() {
  const { loan, setLoan, scenarioB, setScenarioB } = useLoan();
  const a = useLoanModel(loan), b = useLoanModel(scenarioB);
  const comparison = a.validation.valid && b.validation.valid ? compareScenarios(a.validation.values, b.validation.values) : null;
  const deltaCurrency = amount => `${amount > 0 ? '+' : ''}${formatInr(amount)}`;
  const rows = comparison ? [
    ['Loan amount', formatInr(comparison.a.amount), formatInr(comparison.b.amount), deltaCurrency(comparison.difference.amount)],
    ['Interest rate', formatPercent(comparison.a.rate), formatPercent(comparison.b.rate), `${comparison.difference.rate > 0 ? '+' : ''}${comparison.difference.rate.toFixed(1)} pp`],
    ['Tenure', `${comparison.a.years} years`, `${comparison.b.years} years`, `${comparison.difference.years > 0 ? '+' : ''}${comparison.difference.years} years`],
    ['Monthly EMI', formatInr(comparison.a.emi), formatInr(comparison.b.emi), deltaCurrency(comparison.difference.emi)],
    ['Total interest', formatInr(comparison.a.totalInterest), formatInr(comparison.b.totalInterest), deltaCurrency(comparison.difference.totalInterest)],
    ['Total repayment', formatInr(comparison.a.totalRepayment), formatInr(comparison.b.totalRepayment), deltaCurrency(comparison.difference.totalRepayment)],
  ] : [];
  return <div className="page-stack"><PageHeading eyebrow="SIDE BY SIDE" title="Compare two plans" description="Edit either scenario. Differences show B minus A."/>
    <div className="scenario-inputs"><section className="scenario-panel"><div className="panel-heading"><h2>Scenario A</h2><span>Current calculator</span></div><LoanFields value={loan} onChange={setLoan} prefix="compare-a" presets={false}/></section><section className="scenario-panel"><div className="panel-heading"><h2>Scenario B</h2><button className="small-action" onClick={() => setScenarioB({ ...loan })}>Copy A to B</button></div><LoanFields value={scenarioB} onChange={setScenarioB} prefix="compare-b" presets={false}/></section></div>
    {comparison ? <div className="comparison-table-wrap"><table className="comparison-table"><thead><tr><th>Measure</th><th>Scenario A</th><th>Scenario B</th><th>B − A</th></tr></thead><tbody>{rows.map(([label, av, bv, diff]) => <tr key={label}><th scope="row">{label}</th><td>{av}</td><td>{bv}</td><td>{diff}</td></tr>)}</tbody></table></div> : <p className="empty-page">Check both scenarios to compare them.</p>}
  </div>;
}
