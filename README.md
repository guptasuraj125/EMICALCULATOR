# LoanLens

LoanLens is an independent, frontend-only loan planning calculator inspired by the Credit Samadhaan assessment brief. It is not an official Credit Samadhaan product or a lender quotation.

## Features

- Live EMI estimates with validated amount, rate and tenure inputs, sliders and presets.
- Principal and interest breakdown with repayment share percentages.
- Expandable annual amortization summaries and monthly payment details.
- Independent Scenario B comparison using B minus A differences.
- One percentage point interest sensitivity, constrained to 0–30%.
- Dynamic repayment insights, print report, Web Share API and clipboard fallback.
- Responsive layouts, keyboard focus styles, accessible labels and validation feedback.

## Technology

React 19, Vite, JavaScript ES modules, custom CSS, locally bundled Inter Variable, Lucide icons, Vitest, React Testing Library and jsdom. No backend or remote calculation service is used.

## Run locally

```sh
npm install
npm run dev
```

## Commands

```sh
npm run test       # watch mode
npm run test:run   # one test run
npm run lint
npm run build
npm run preview
```

## Formula and assumptions

Monthly rate is the annual percentage rate divided by 12 and 100. For principal `P`, monthly rate `r`, and `n` monthly instalments, EMI is `P × r × (1+r)^n / ((1+r)^n − 1)`. When `r` is zero, EMI is `P / n`. Interest is applied monthly to the opening outstanding balance. Calculations keep full floating point precision internally and round only for display. The last schedule row settles the remaining principal to avoid accumulated floating point residue.

The estimate assumes a fixed annual interest rate and equal monthly reducing-balance instalments. Processing fees, insurance and other lender charges are excluded. Display rounding and lender quotations may differ.

## Structure

```text
src/
  lib/emi.js          Pure calculation, validation and formatting functions
  lib/emi.test.js     Calculation and validation tests
  test/setup.js       Testing Library setup
  App.jsx             Calculator interface and derived UI state
  App.test.jsx        User interaction tests
  index.css           Design tokens, responsive and print styles
  main.jsx            React entry point
```

## Limitations

This is an educational planning estimate. EMI rounding/payment timing, lender-specific rate conventions, floating rates, fees, taxes and payment holidays are not modeled. Native sharing depends on browser support; clipboard use requires a secure context in most browsers.
