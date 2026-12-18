import { formatInr, formatPercent } from '../lib/emi';

export function Breakdown({ summary, compact = false }) {
  return <section className={`repayment-breakdown${compact ? ' compact' : ''}`} aria-label="Principal and interest breakdown">
    <div className="breakdown-track" role="img" aria-label={`Principal ${formatPercent(summary.principalPercent)}, interest ${formatPercent(summary.interestPercent)}`}><span className="principal-segment" style={{ width: `${summary.principalPercent}%` }}/><span className="interest-segment" style={{ width: `${summary.interestPercent}%` }}/></div>
    <div className="breakdown-values"><div><span><i className="legend-mark principal-mark"/>Principal</span><strong>{formatInr(summary.amount)}</strong><small>{formatPercent(summary.principalPercent)}</small></div><div><span><i className="legend-mark interest-mark"/>Interest</span><strong>{formatInr(summary.totalInterest)}</strong><small>{formatPercent(summary.interestPercent)}</small></div></div>
  </section>;
}
