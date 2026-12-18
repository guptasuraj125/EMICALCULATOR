# LoanLens

LoanLens is an independent loan planning calculator. It estimates monthly EMI, total interest and repayment without sending loan details to a server. It is not an official Credit Samadhaan product or a lender quotation.

## Pages

- **Calculator** — loan amount, annual rate, tenure, sliders, presets and a compact repayment breakdown.
- **Schedule** — yearly totals and expandable monthly amortization rows.
- **Compare** — independently editable Scenario A and B, with differences calculated as B minus A.
- **Insights** — dynamic borrowing insight, rate sensitivity and expandable explanations.
- **Reports** — print friendly report, sharing and calculation assumptions.

Loan values live in a shared React context, so calculator edits carry through the other pages during the session. React Router provides real client-side routes and active navigation state.

## Tech stack

React, Vite, JavaScript, React Router, custom CSS, locally bundled Manrope Variable, Lucide icons, Vitest and React Testing Library. The financial functions remain in `src/lib/emi.js`, separate from page components.

## Run locally

```sh
npm install
npm run dev
```

## Commands

```sh
npm run test       # watch mode
npm run test:run   # single test run
npm run lint
npm run build
npm run preview
```

## EMI formula and assumptions

Monthly rate is the annual rate divided by 12 and 100. For principal `P`, monthly rate `r`, and `n` monthly instalments:

```text
EMI = P × r × (1+r)^n / ((1+r)^n − 1)
```

At zero interest, EMI is `P / n`. Interest is calculated each month on the opening outstanding principal. Calculations keep full floating point precision internally and round only for display; the last schedule row settles the remaining principal to prevent floating point residue.

The estimate assumes a fixed annual rate and monthly reducing-balance instalments. Processing fees, insurance, taxes and other lender charges are excluded. Display rounding and payment timing can differ from a lender's quotation.

## Project structure

```text
src/
  components/       Shared navigation, input fields, breakdown and page heading
  context/          Shared calculator and comparison state, derived loan model
  lib/emi.js        Pure EMI, validation, schedule, comparison and insight logic
  pages/            Calculator, schedule, comparison, insights and report routes
  test/             Testing Library setup
  App.jsx           Router and page route definitions
  App.test.jsx      Route and interaction tests
  index.css         Design tokens, responsive layouts and print styles
```

## Limitations

Variable rates, payment holidays, lender specific timing, fees and taxes are not modeled. Native share depends on browser support; clipboard access generally requires a secure browser context.
