import { ArrowDown, ArrowUp } from 'lucide-react';
import { Breakdown } from '../components/Breakdown';
import { PageHeading } from '../components/PageHeading';
import { useLoan, useLoanModel } from '../context/LoanContext';
import { formatInr, formatPercent } from '../lib/emi';

export function InsightsPage() {
  const { loan } = useLoan();
  const { summary, insights, sensitivity } = useLoanModel(loan);
  return <div className="page-stack"><PageHeading eyebrow="UNDERSTAND THE TRADE-OFFS" title="Insights & analysis" description="A few useful ways to read your estimate."/>
    {summary ? <><section className="insight-overview"><div><p className="eyebrow">BORROWING INSIGHT</p>{insights.map((text, i) => <p className="insight-sentence" key={i}>{text}</p>)}</div><Breakdown summary={summary}/></section><section className="analysis-section"><div className="panel-heading"><div><p className="eyebrow">RATE SCENARIOS</p><h2>EMI sensitivity</h2></div><span>±1 percentage point</span></div><div className="sensitivity-grid">{[[sensitivity.decrease, 'Rate decrease', ArrowDown], [sensitivity.increase, 'Rate increase', ArrowUp]].map(([item, label, Icon]) => <article className="sensitivity-line" key={label}><Icon size={19}/><div><span>{label} · {formatPercent(item.actualRate)}</span><strong>{formatInr(item.emi)} <small>/ month</small></strong><p>{item.clamped ? `Limited to ${formatPercent(item.actualRate)} by the allowed range.` : `${item.difference > 0 ? '+' : ''}${formatInr(item.difference)} per month vs. current EMI.`}</p></div></article>)}</div></section></> : <p className="empty-page">Enter valid loan details to see your analysis.</p>}
    <section className="explanations"><p className="eyebrow">HOW THE ESTIMATE WORKS</p><h2>Calculation notes</h2><details><summary>Reducing-balance interest</summary><p>Interest is calculated each month on the opening outstanding principal. As principal is repaid, the interest portion usually falls.</p></details><details><summary>What tenure changes</summary><p>A longer loan term spreads principal over more payments. EMI may fall while total interest may rise.</p></details><details><summary>Rate convention</summary><p>The annual rate is treated as fixed and divided into monthly periods for this estimate.</p></details></section>
  </div>;
}
