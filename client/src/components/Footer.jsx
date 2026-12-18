import { Link } from 'react-router-dom';
import CelestiaLogo from './CelestiaLogo.jsx';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <CelestiaLogo size={30} />
            <p className="footer-tagline">
              A refined cosmic advisory atelier uniting Vedic planetary calculations, Chaldean
              numerology, and thoughtful AI consultation for founders and creators.
            </p>
          </div>

          <div>
            <h4 className="footer-heading">Platform</h4>
            <ul className="footer-list">
              <li>
                <a href="/#features">Features</a>
              </li>
              <li>
                <a href="/#how-it-works">How It Works</a>
              </li>
              <li>
                <a href="/#sample-reading">Sample Report</a>
              </li>
              <li>
                <a href="/#faq">Frequently Asked Questions</a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Consultation</h4>
            <ul className="footer-list">
              <li>
                <Link to="/register">Create Account</Link>
              </li>
              <li>
                <Link to="/login">Sign In</Link>
              </li>
              <li>
                <Link to="/dashboard">Client Dashboard</Link>
              </li>
              <li>
                <Link to="/consultation/new">Start New Reading</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-disclaimer">
            Advisory Note: Celestia blends traditional Vedic astrology and Chaldean numerology with
            general strategic reflection. Interpretations do not scientifically predict market
            demand, sales, profits, or guaranteed business outcomes.
          </p>
          <p className="footer-copy">© {new Date().getFullYear()} Celestia Atelier. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
