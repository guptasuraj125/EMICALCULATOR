import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const links = [['/', 'Calculator'], ['/schedule', 'Schedule'], ['/compare', 'Compare'], ['/insights', 'Insights'], ['/reports', 'Reports']];

export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  return <div className="site-shell">
    <header className="site-header"><div className="header-inner">
      <NavLink to="/" className="brand" aria-label="LoanLens home"><span className="brand-glyph">L</span><span>LoanLens</span></NavLink>
      <button className="menu-toggle" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} onClick={() => setMenuOpen(open => !open)}>{menuOpen ? <X size={20}/> : <Menu size={20}/>}</button>
      <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">{links.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setMenuOpen(false)} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>{label}</NavLink>)}</nav>
      <span className="header-note">Independent loan planning</span>
    </div></header>
    <main className="main-content"><Outlet /></main>
    <footer className="site-footer"><span>LoanLens</span><span>Planning estimate · Not a lender quotation</span></footer>
  </div>;
}
