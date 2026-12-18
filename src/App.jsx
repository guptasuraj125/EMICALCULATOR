import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Calculator, ChevronDown, CircleHelp, Printer, Share2 } from 'lucide-react';
import { LIMITS, buildInsights, buildSchedule, calculateLoanSummary, calculateSensitivity, compareScenarios, formatInr, formatPercent, summarizeByYear, validateLoanInputs } from './lib/emi';

const initial = { amount: '2500000', rate: '8.5', years: '20' };
function LoanFields({ value, onChange, prefix }) {
  const validated = validateLoanInputs(value);
  const fields = [
    { key: 'amount', title: 'Loan amount', suffix: '', min: LIMITS.amount.min, max: LIMITS.amount.max, step: LIMITS.amount.step, hint: 'The principal you plan to borrow.' },
    { key: 'rate', title: 'Annual interest rate', suffix: '% p.a.', min: 0, max: 30, step: 0.1, hint: 'A fixed annual rate, applied monthly to your outstanding balance.' },
    { key: 'years', title: 'Loan tenure', suffix: 'years', min: 1, max: 30, step: 1, hint: 'A longer tenure can lower EMI while increasing total interest.' },
  ];
  return <div className="fields">{fields.map(field => {
    const id = `${prefix}-${field.key}`, n = validated.values[field.key], error = validated.errors[field.key];
    const sliderMax = field.key === 'amount' ? LIMITS.amount.sliderMax : field.max;
    return <div className="field" key={field.key}>
      <div className="field-head"><label htmlFor={id}>{field.title}</label><span>{field.suffix || 'INR'}</span></div>
      <div className={`input-wrap ${error ? 'invalid' : ''}`}><input id={id} inputMode="decimal" value={value[field.key]} aria-invalid={Boolean(error)} aria-describedby={`${id}-hint ${id}-error`} onChange={e => onChange({ ...value, [field.key]: e.target.value })} /><span>{field.suffix || '₹'}</span></div>
      <input className="range" aria-label={`${field.title} slider`} type="range" min={field.min} max={sliderMax} step={field.step} value={Number.isFinite(n) ? Math.min(sliderMax, Math.max(field.min, n)) : field.min} onChange={e => onChange({ ...value, [field.key]: e.target.value })} />
      {field.key === 'amount' && Number.isFinite(n) && n > sliderMax && <p className="range-note">Slider range ends at ₹1 crore. Your entered amount is preserved.</p>}
      <p className="hint" id={`${id}-hint`}><CircleHelp size={14} />{field.hint}</p>
      <p className="error" id={`${id}-error`} role="alert">{error || ''}</p>
    </div>;
  })}</div>;
}

function App() {
  const [loan, setLoan] = useState(initial);
  const [scenario, setScenario] = useState(null);
  const [openYears, setOpenYears] = useState({ 1: true });
  const [feedback, setFeedback] = useState('');
  const validation = validateLoanInputs(loan);
  const summary = useMemo(() => validation.valid ? calculateLoanSummary(validation.values) : null, [validation.valid, validation.values.amount, validation.values.rate, validation.values.years]);
  const schedule = useMemo(() => summary ? summarizeByYear(buildSchedule(summary.amount, summary.rate, summary.months)) : [], [summary]);
  const sensitivity = summary ? calculateSensitivity(validation.values) : null;
  const insights = summary ? buildInsights(summary) : [];
  const scenarioValidation = scenario ? validateLoanInputs(scenario) : null;
  const compare = scenario && scenarioValidation.valid && validation.valid ? compareScenarios(validation.values, scenarioValidation.values) : null;
  const setPreset = (key, n) => setLoan(v => ({ ...v, [key]: String(n) }));
  async function share() {
    if (!summary) return;
    const message = `LoanLens estimate\nLoan amount: ${formatInr(summary.amount)}\nRate: ${formatPercent(summary.rate)} p.a.\nTenure: ${summary.years} years\nMonthly EMI: ${formatInr(summary.emi)}\nTotal interest: ${formatInr(summary.totalInterest)}\nTotal repayment: ${formatInr(summary.totalRepayment)}\n${location.href}`;
    try {
      if (navigator.share) await navigator.share({ title: 'LoanLens loan summary', text: message });
      else if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(message);
      else throw new Error('Sharing is unavailable in this browser.');
      setFeedback(navigator.share ? 'Loan summary shared.' : 'Loan summary copied to clipboard.');
    } catch (error) { setFeedback(error.name === 'AbortError' ? 'Sharing cancelled.' : 'Could not share. Please try again.'); }
  }
  return <div className="page">
    <header className="topbar"><a className="brand" href="#top"><span className="brand-mark"><Calculator size={19}/></span>LoanLens</a><span className="independent">An independent planning tool</span></header>
    <main id="top">
      <section className="intro"><p className="eyebrow">LOAN PLANNING, MADE CLEAR</p><h1>Understand your EMI.<br/><em>See the full cost.</em></h1><p>Explore how your loan amount, interest rate and tenure shape repayment.</p></section>
      <section className="calculator-layout" aria-label="Loan EMI calculator">
        <div className="input-panel"><div className="section-title"><div><p className="eyebrow">YOUR LOAN</p><h2>Set your numbers</h2></div><span className="step-label">01 — 03</span></div>
          <LoanFields value={loan} onChange={setLoan} prefix="loan" />
          <div className="preset-group"><span>Loan amount</span>{[[100000,'₹1 lakh'],[500000,'₹5 lakh'],[1000000,'₹10 lakh'],[2000000,'₹20 lakh']].map(([n,label])=><button key={n} onClick={()=>setPreset('amount',n)}>{label}</button>)}</div>
          <div className="preset-group"><span>Tenure</span>{[1,3,5,7].map(n=><button key={n} onClick={()=>setPreset('years',n)}>{n} {n===1?'year':'years'}</button>)}</div>
        </div>
        <div className="result-panel" aria-live="polite">
          <div className="result-label"><span>ESTIMATED MONTHLY EMI</span><span className="live-dot">LIVE ESTIMATE</span></div>
          {summary ? <><p className="emi-value">{formatInr(summary.emi)}</p><p className="subline">for {summary.months} monthly instalments</p>
            <div className="metric-row"><div><span>Total interest</span><strong>{formatInr(summary.totalInterest)}</strong></div><div><span>Total repayment</span><strong>{formatInr(summary.totalRepayment)}</strong></div></div>
            <div className="breakdown"><div className="breakdown-head"><h3>Repayment breakdown</h3><span>Share of total</span></div><div className="bar" role="img" aria-label={`Principal ${formatPercent(summary.principalPercent)}, interest ${formatPercent(summary.interestPercent)}`}><span style={{width:`${summary.principalPercent}%`}}/><span style={{width:`${summary.interestPercent}%`}}/></div><div className="legend"><div><i className="principal-dot"/><span>Principal <b>{formatPercent(summary.principalPercent)}</b><small>{formatInr(summary.amount)}</small></span></div><div><i className="interest-dot"/><span>Interest <b>{formatPercent(summary.interestPercent)}</b><small>{formatInr(summary.totalInterest)}</small></span></div></div></div>
            <div className="insights"><p className="eyebrow">WHAT THIS MEANS</p>{insights.map(text=><p key={text}>{text}</p>)}</div>
          </> : <div className="empty-result"><strong>Complete the loan details</strong><p>Valid inputs will show your estimated EMI and repayment breakdown here.</p></div>}
        </div>
      </section>
      <section className="lower-grid">
        <section className="section-block schedule-section"><div className="section-title"><div><p className="eyebrow">REPAYMENT BY YEAR</p><h2>Amortization schedule</h2></div><span className="section-note">Reducing balance</span></div>
          {summary ? <div className="year-list">{schedule.map(y=><details key={y.year} open={openYears[y.year] || false} onToggle={e=>{const isOpen=e.currentTarget.open;setOpenYears(v=>({...v,[y.year]:isOpen}));}}><summary><span className="year-name">Year {y.year} <ChevronDown size={16}/></span><span>EMI {formatInr(y.totalEmiPaid)}</span><span>Principal {formatInr(y.principalPaid)}</span><span>Interest {formatInr(y.interestPaid)}</span><span className="muted">Balance {formatInr(y.closingBalance)}</span></summary><div className="table-scroll"><table><thead><tr><th>Month</th><th>Opening balance</th><th>Principal</th><th>Interest</th><th>EMI</th><th>Closing balance</th></tr></thead><tbody>{y.months.map(row=><tr key={row.instalment}><td>{row.instalment}</td><td>{formatInr(row.openingBalance)}</td><td>{formatInr(row.principalPaid)}</td><td>{formatInr(row.interestPaid)}</td><td>{formatInr(row.emi)}</td><td>{formatInr(row.closingBalance)}</td></tr>)}</tbody></table></div></details>)}</div> : <p className="muted">Enter valid loan details to view the repayment schedule.</p>}
        </section>
        <section className="section-block sensitivity"><div className="section-title"><div><p className="eyebrow">RATE CHECK</p><h2>EMI sensitivity</h2></div></div><p className="section-copy">See how a one percentage point rate change affects your monthly payment.</p>
          {sensitivity ? <div className="sensitivity-list">{[sensitivity.decrease,sensitivity.increase].map((item,i)=><div className="sensitivity-item" key={i}><span className="sensitivity-icon">{i===0?<ArrowDown size={17}/>:<ArrowUp size={17}/>}</span><div><b>{i===0?'Rate decreases':'Rate increases'} to {formatPercent(item.actualRate)}</b><small>{item.clamped?`Rate limited to ${formatPercent(item.actualRate)} by the 0%–30% range. `:''}{formatInr(item.emi)} EMI</small></div><strong className={item.difference>0?'positive':''}>{item.difference>0?'+':''}{formatInr(item.difference)}</strong></div>)}</div> : <p className="muted">Available when your inputs are valid.</p>}
        </section>
      </section>
      <section className="section-block comparison"><div className="section-title"><div><p className="eyebrow">EXPLORE A DIFFERENT PLAN</p><h2>Compare loan scenarios</h2></div>{scenario && <button className="text-button" onClick={()=>setScenario(null)}>Hide comparison</button>}</div>
        {!scenario ? <button className="outline-button" onClick={()=>setScenario({...loan})}>+ &nbsp;Compare with another loan</button> : <div className="scenario-layout"><div className="scenario-card"><h3>Scenario B</h3><LoanFields value={scenario} onChange={setScenario} prefix="scenario" /></div><div className="scenario-result"><h3>{compare?'Scenario B − Scenario A':'Comparison'}</h3>{compare ? <div className="diff-list">{[['Loan amount',compare.difference.amount],['Interest rate',compare.difference.rate,'rate'],['Tenure',compare.difference.years,'years'],['Monthly EMI',compare.difference.emi],['Total interest',compare.difference.totalInterest],['Total repayment',compare.difference.totalRepayment]].map(([label,val,unit])=><div key={label}><span>{label}</span><strong>{val>0?'+':''}{unit==='rate'?`${val.toFixed(1)} pp`:unit==='years'?`${val} years`:formatInr(val)}</strong></div>)}</div>:<p className="muted">Enter valid Scenario B details to compare estimates.</p>}</div></div>}
      </section>
      <section className="actions-row"><div><p className="eyebrow">KEEP THIS ESTIMATE</p><h2>Take your numbers with you</h2></div><div className="action-buttons"><button className="outline-button" onClick={()=>window.print()}><Printer size={16}/> Print summary</button><button className="dark-button" onClick={share}><Share2 size={16}/> Share summary</button></div><p className="sr-only" role="status">{feedback}</p></section>
      <section className="section-block assumptions"><p className="eyebrow">A NOTE ON THE ESTIMATE</p><h2>Calculation assumptions</h2><p>We assume a fixed annual interest rate with monthly reducing-balance interest. Each month’s interest is calculated on the opening outstanding balance. Processing fees, insurance and other lender charges are excluded. Display rounding may differ from lender calculations, and actual lender quotations may vary.</p></section>
    </main>
    <footer><span>LoanLens</span><span>Independent estimate · Not a lender quotation</span></footer>
    <section className="print-report" aria-hidden="true"><h1>LoanLens · Loan summary</h1><p>Report date: {new Date().toLocaleDateString('en-IN')}</p>{summary&&<><p>Loan amount: {formatInr(summary.amount)}</p><p>Interest rate: {formatPercent(summary.rate)} p.a.</p><p>Tenure: {summary.years} years</p><p>Monthly EMI: {formatInr(summary.emi)}</p><p>Total interest: {formatInr(summary.totalInterest)}</p><p>Total repayment: {formatInr(summary.totalRepayment)}</p><p>Principal: {formatInr(summary.amount)} ({formatPercent(summary.principalPercent)}) · Interest: {formatInr(summary.totalInterest)} ({formatPercent(summary.interestPercent)})</p><p>Assumptions: Fixed annual rate, monthly reducing balance; fees, insurance and lender charges excluded. Display rounding may differ from lender calculations.</p></>}</section>
  </div>;
}
export default App;
