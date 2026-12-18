export const LIMITS = Object.freeze({ amount: { min: 10000, max: 50000000, sliderMax: 10000000, step: 10000 }, rate: { min: 0, max: 30, step: 0.1 }, years: { min: 1, max: 30, step: 1 } });

export function parseLoanValue(raw) {
  if (typeof raw !== 'string' && typeof raw !== 'number') return NaN;
  const text = String(raw).trim();
  if (!text || !/^(?:(?:\d{1,2}(?:,\d{2})*,\d{3}|\d{1,3},\d{3}|\d+)(?:\.\d*)?|\.\d+)$/.test(text)) return NaN;
  const n = Number(text.replaceAll(',', ''));
  return Number.isFinite(n) ? n : NaN;
}

export function validateLoanInputs(raw) {
  const values = { amount: parseLoanValue(raw.amount), rate: parseLoanValue(raw.rate), years: parseLoanValue(raw.years) };
  const errors = {};
  if (!String(raw.amount ?? '').trim()) errors.amount = 'Enter a loan amount.';
  else if (/^-\s*\d/.test(String(raw.amount).trim())) errors.amount = 'Loan amount must be between ₹10,000 and ₹5 crore.';
  else if (!Number.isFinite(values.amount)) errors.amount = 'Enter a valid number (commas are allowed).';
  else if (values.amount < LIMITS.amount.min || values.amount > LIMITS.amount.max) errors.amount = 'Loan amount must be between ₹10,000 and ₹5 crore.';
  if (!String(raw.rate ?? '').trim()) errors.rate = 'Enter an annual interest rate.';
  else if (/^-\s*\d/.test(String(raw.rate).trim())) errors.rate = 'Rate must be between 0% and 30%.';
  else if (!Number.isFinite(values.rate)) errors.rate = 'Enter a valid interest rate.';
  else if (values.rate < 0 || values.rate > 30) errors.rate = 'Rate must be between 0% and 30%.';
  if (!String(raw.years ?? '').trim()) errors.years = 'Enter a loan tenure.';
  else if (!Number.isFinite(values.years)) errors.years = 'Enter a valid tenure in whole years.';
  else if (!Number.isInteger(values.years) || values.years < 1 || values.years > 30) errors.years = 'Tenure must be a whole number from 1 to 30 years.';
  return { valid: Object.keys(errors).length === 0, values, errors };
}

export function calculateEmi(principal, annualRate, months) {
  if (![principal, annualRate, months].every(Number.isFinite) || principal < 0 || annualRate < 0 || months <= 0) return NaN;
  const r = annualRate / 1200;
  return r === 0 ? principal / months : principal * r * (1 + r) ** months / ((1 + r) ** months - 1);
}

export function calculateLoanSummary({ amount, rate, years }) {
  const months = years * 12;
  const emi = calculateEmi(amount, rate, months);
  const totalRepayment = emi * months;
  const totalInterest = Math.max(0, totalRepayment - amount);
  return { amount, rate, years, months, emi, totalRepayment, totalInterest, principalPercent: amount / totalRepayment * 100, interestPercent: totalInterest / totalRepayment * 100 };
}

export function buildSchedule(amount, rate, months) {
  const emi = calculateEmi(amount, rate, months);
  const monthlyRate = rate / 1200;
  let balance = amount;
  return Array.from({ length: months }, (_, i) => {
    const openingBalance = balance;
    const interestPaid = openingBalance * monthlyRate;
    const principalPaid = i === months - 1 ? balance : Math.min(balance, emi - interestPaid);
    balance = Math.max(0, balance - principalPaid);
    return { instalment: i + 1, openingBalance, principalPaid, interestPaid, emi: principalPaid + interestPaid, closingBalance: balance };
  });
}

export function summarizeByYear(schedule) {
  const years = [];
  schedule.forEach(row => {
    const year = Math.ceil(row.instalment / 12);
    let group = years[year - 1];
    if (!group) years[year - 1] = group = { year, principalPaid: 0, interestPaid: 0, totalEmiPaid: 0, closingBalance: 0, months: [] };
    group.principalPaid += row.principalPaid; group.interestPaid += row.interestPaid; group.totalEmiPaid += row.emi; group.closingBalance = row.closingBalance; group.months.push(row);
  });
  return years;
}

export function compareScenarios(a, b) {
  const sa = calculateLoanSummary(a), sb = calculateLoanSummary(b);
  return { a: sa, b: sb, difference: { amount: sb.amount - sa.amount, rate: sb.rate - sa.rate, years: sb.years - sa.years, emi: sb.emi - sa.emi, totalInterest: sb.totalInterest - sa.totalInterest, totalRepayment: sb.totalRepayment - sa.totalRepayment } };
}

export function calculateSensitivity({ amount, rate, years }) {
  const calc = requested => { const actualRate = Math.min(30, Math.max(0, requested)); return { requestedRate: requested, actualRate, clamped: actualRate !== requested, emi: calculateEmi(amount, actualRate, years * 12) }; };
  const baseEmi = calculateEmi(amount, rate, years * 12);
  const decrease = calc(rate - 1), increase = calc(rate + 1);
  return { baseEmi, decrease: { ...decrease, difference: decrease.emi - baseEmi }, increase: { ...increase, difference: increase.emi - baseEmi } };
}

export function buildInsights(summary) {
  if (summary.rate === 0) return [`Your monthly commitment is ${formatInr(summary.emi)} for ${summary.months} months.`, `You will repay ${formatInr(summary.totalRepayment)} in total; no interest is payable at 0%.`];
  const perHundred = summary.totalInterest / summary.amount * 100;
  const burden = perHundred < 1 ? 'less than ₹1' : `₹${Math.round(perHundred)}`;
  return [`For every ₹100 borrowed, approximately ${burden} goes towards interest.`, `Your monthly commitment is ${formatInr(summary.emi)}; total repayment is ${formatInr(summary.totalRepayment)}.`];
}

export function formatInr(value, decimals = 0) { return Number.isFinite(value) ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: decimals, minimumFractionDigits: decimals }).format(value) : '—'; }
export function formatPercent(value, decimals = 1) { return Number.isFinite(value) ? `${value.toFixed(decimals)}%` : '—'; }
