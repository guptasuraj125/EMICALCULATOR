import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LoanProvider } from './context/LoanContext';
import { AppLayout } from './components/AppLayout';
import { CalculatorPage } from './pages/CalculatorPage';
import { SchedulePage } from './pages/SchedulePage';
import { ComparePage } from './pages/ComparePage';
import { InsightsPage } from './pages/InsightsPage';
import { ReportsPage } from './pages/ReportsPage';

export default function App() {
  return <BrowserRouter><LoanProvider><Routes><Route element={<AppLayout />}>
    <Route index element={<CalculatorPage />} />
    <Route path="schedule" element={<SchedulePage />} />
    <Route path="compare" element={<ComparePage />} />
    <Route path="insights" element={<InsightsPage />} />
    <Route path="reports" element={<ReportsPage />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Route></Routes></LoanProvider></BrowserRouter>;
}
