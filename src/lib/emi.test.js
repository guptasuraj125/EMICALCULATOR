import { describe, expect, it } from 'vitest';
import { buildInsights, buildSchedule, calculateEmi, calculateSensitivity, calculateLoanSummary, compareScenarios, formatInr, summarizeByYear, validateLoanInputs } from './emi';

describe('loan calculations', () => {
  it('matches the known EMI reference and handles zero interest', () => {
    expect(calculateEmi(1000000, 10, 120)).toBeCloseTo(13215.07, 1);
    expect(calculateEmi(120000, 0, 12)).toBe(10000);
    expect(calculateEmi(120000, 0.0001, 12)).toBeGreaterThan(10000);
  });
  it('keeps repayment shares and common input boundaries accurate', () => {
    const summary = calculateLoanSummary({ amount: 50000000, rate: 30, years: 30 });
    expect(summary.emi).toBeGreaterThan(0);
    expect(summary.principalPercent + summary.interestPercent).toBeCloseTo(100, 10);
    expect(validateLoanInputs({ amount:'10000', rate:'.5', years:'1' }).valid).toBe(true);
    expect(validateLoanInputs({ amount:'10000', rate:'8.', years:'1' }).valid).toBe(true);
    expect(validateLoanInputs({ amount:'12,34,567', rate:'8', years:'1' }).valid).toBe(true);
    expect(validateLoanInputs({ amount:'1,234,567', rate:'8', years:'1' }).valid).toBe(false);
  });
  it('reconciles a decimal principal amortization schedule', () => {
    const rows = buildSchedule(123456.78, 8.4, 36);
    expect(rows.every((r, i) => r.principalPaid + r.interestPaid === r.emi && (!i || r.closingBalance <= rows[i - 1].closingBalance))).toBe(true);
    expect(rows.at(-1).closingBalance).toBeCloseTo(0, 7);
    expect(rows.reduce((s, r) => s + r.principalPaid, 0)).toBeCloseTo(123456.78, 7);
    const summary = calculateLoanSummary({ amount: 123456.78, rate: 8.4, years: 3 });
    expect(rows.reduce((s, r) => s + r.interestPaid, 0)).toBeCloseTo(summary.totalInterest, 6);
    expect(summarizeByYear(rows).reduce((s, y) => s + y.totalEmiPaid, 0)).toBeCloseTo(summary.totalRepayment, 6);
  });
  it('validates boundaries and disallows exponent, signs and fractional years', () => {
    expect(validateLoanInputs({ amount:'10,000', rate:'0', years:'1' }).valid).toBe(true);
    for (const amount of ['','-1','0','1e1','0x10','1.2.3','Infinity','50000001']) expect(validateLoanInputs({ amount, rate:'8', years:'5' }).valid).toBe(false);
    expect(validateLoanInputs({ amount:'50000000', rate:'30', years:'30' }).valid).toBe(true);
    expect(validateLoanInputs({ amount:'10000', rate:'8', years:'1.5' }).valid).toBe(false);
    expect(validateLoanInputs({ amount:'.5', rate:'8.', years:'1' }).valid).toBe(false);
  });
  it('compares B minus A and clamps rate sensitivity', () => {
    expect(compareScenarios({amount:100000,rate:8,years:5},{amount:100000,rate:8,years:5}).difference.emi).toBe(0);
    expect(calculateSensitivity({amount:100000,rate:0,years:1}).decrease).toMatchObject({actualRate:0,clamped:true});
    expect(calculateSensitivity({amount:100000,rate:30,years:1}).increase).toMatchObject({actualRate:30,clamped:true});
    expect(formatInr(100000)).toContain('1,00,000');
  });
  it('describes tiny interest without calling it zero', () => {
    const tiny = calculateLoanSummary({ amount:100000, rate:0.0001, years:1 });
    expect(tiny.totalInterest).toBeGreaterThan(0);
    expect(buildInsights(tiny)[0]).toContain('less than ₹1');
    expect(buildInsights(calculateLoanSummary({ amount:100000, rate:0, years:1 }))[1]).toContain('no interest is payable');
  });
});
