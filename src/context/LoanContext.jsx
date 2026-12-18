import { createContext, useContext, useMemo, useState } from 'react';
import { buildInsights, buildSchedule, calculateLoanSummary, calculateSensitivity, summarizeByYear, validateLoanInputs } from '../lib/emi';

const starterLoan = { amount: '2500000', rate: '8.5', years: '20' };
const LoanContext = createContext(null);

export function LoanProvider({ children }) {
  const [loan, setLoan] = useState(starterLoan);
  const [scenarioB, setScenarioB] = useState({ ...starterLoan });
  const value = useMemo(() => ({ loan, setLoan, scenarioB, setScenarioB }), [loan, scenarioB]);
  return <LoanContext.Provider value={value}>{children}</LoanContext.Provider>;
}

export function useLoan() {
  const context = useContext(LoanContext);
  if (!context) throw new Error('useLoan must be used inside LoanProvider');
  return context;
}

export function useLoanModel(raw, { withSchedule = false } = {}) {
  const validation = validateLoanInputs(raw);
  const values = validation.values;
  const summary = validation.valid ? calculateLoanSummary(values) : null;
  const schedule = withSchedule && summary ? summarizeByYear(buildSchedule(summary.amount, summary.rate, summary.months)) : [];
  return { validation, summary, schedule, insights: summary ? buildInsights(summary) : [], sensitivity: summary ? calculateSensitivity(values) : null };
}
