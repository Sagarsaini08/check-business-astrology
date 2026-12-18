import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Sparkles,
  Scale,
  ShieldCheck,
  ChevronDown,
  FileText,
  Orbit,
  Star,
  Briefcase,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import './LandingPage.css';

const FEATURES = [
  {
    icon: Orbit,
    title: 'Authentic Vedic Ephemeris',
    description:
      'Birth date, time, and coordinates are calculated securely through the Free Astrology API to anchor every interpretation in real planetary placements.',
  },
  {
    icon: Scale,
    title: 'Transparent Chaldean Numerology',
    description:
      'Every letter of your name, product name, and brand name is mapped step-by-step using classical Chaldean values, showing compound and root numbers clearly.',
  },
  {
    icon: BookOpen,
    title: 'Written Personal Consultation',
    description:
      'Receive an articulate, human-toned multi-section narrative instead of sterile data tables—written as if sitting down with a seasoned advisor.',
  },
  {
    icon: Briefcase,
    title: 'Brand & Market Reflection',
    description:
      'Connect symbolic owner-brand harmony with grounded business planning, positioning ideas, customer attraction themes, and realistic market considerations.',
  },
  {
    icon: FileText,
    title: 'Print & PDF Dossier',
    description:
      'Browse with an interactive table of contents, inspect technical planetary data in an expandable appendix, and print or save your reading as a clean PDF.',
  },
  {
    icon: ShieldCheck,
    title: 'Private Sanctuary & Ethics',
    description:
      'Protected by HTTP-only JWT sessions and private MongoDB storage—with honest guidance that never fabricates planetary data or promises guaranteed profits.',
  },
];

const STEPS = [
  {
    number: '01',
    title: 'Share Your Birth & Venture Details',
    description:
      'Enter your full name, birth date, birth time, birthplace, product name, brand name, business description, and the core question on your mind.',
  },
  {
    number: '02',
    title: 'Celestial & Numerological Synthesis',
    description:
      'Our backend securely retrieves Vedic planetary positions for your exact birth coordinates and computes transparent Chaldean numerology sums.',
  },
  {
    number: '03',
    title: 'Read Your Tailored Consultation',
    description:
      'Explore six structured written chapters—from personal leadership and brand alignment to practical business recommendations and an expandable technical chart.',
  },
];

const DEMO_TESTIMONIALS = [
  {
    name: 'Aarav Mehta',
    role: 'Demo Profile · Botanical Skincare Founder',
    quote:
      'Instead of handing me vague one-line horoscopes, the sample reading walked through why our brand name’s Chaldean vibration paired naturally with slow, trust-led customer education.',
  },
  {
    name: 'Elena Vance',
    role: 'Demo Profile · Independent Tea & Wellness Studio',
    quote:
      'Having the personal leadership reflection alongside realistic pricing and competitor questions made the consultation genuinely useful when preparing our product launch.',
  },
  {
    name: 'Rohan Kulkarni',
    role: 'Demo Profile · Artisan Home Goods',
    quote:
      'I appreciated the transparency—seeing the exact letter calculations and raw planetary appendix separated from the warm written narrative felt thoughtful and trustworthy.',
  },
];

const FAQS = [
  {
    q: 'How does Celestia combine astrology, numerology, and AI?',
    a: 'When you submit a consultation, Celestia first computes your exact Chaldean numerology breakdowns on the server and fetches real Vedic planetary placements from Free Astrology API using your birth date, time, and coordinates. Our AI consultant then weaves those verified inputs together with your business context into a six-part written reading.',
  },
  {
    q: 'Can Celestia predict guaranteed sales, profits, or business success?',
    a: 'No. Celestia is strictly transparent about this: traditional astrology and numerology offer symbolic frameworks for self-reflection, brand storytelling, and strategic thinking—they cannot scientifically predict market demand, revenue, or commercial outcomes. Section F also provides grounded business research and planning recommendations.',
  },
  {
    q: 'What if I do not know my exact birthplace coordinates or UTC offset?',
    a: 'Celestia includes a built-in birthplace coordinate lookup right inside the consultation form, alongside a clear timezone selector and optional manual latitude/longitude fields so your Vedic chart is calculated accurately.',
  },
  {
    q: 'Are my birth details and business ideas kept private?',
    a: 'Yes. Your account uses bcrypt password hashing and secure HTTP-only JWT cookies. Reports are stored privately in MongoDB under your user ID so only you can view or delete your readings.',
  },
  {
    q: 'Can I save or export my report as a PDF?',
    a: 'Every consultation remains saved in your dashboard indefinitely until you delete it. Inside any report, you can use the Print / Save PDF action for a clean, distraction-free document export.',
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="landing-page">
      {/* HERO */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy animate-fade-up">
            <span className="eyebrow">
              <Sparkles size={14} />
              <span>AI Astrology & Business Atelier</span>
            </span>
            <h1 className="hero-title">Discover Your Cosmic Path.</h1>
            <p className="hero-subtitle">
              Explore your identity, business potential and future possibilities through astrology
              and numerology.
            </p>
            <div className="hero-cta-row">
              <Link
                to={isAuthenticated ? '/consultation/new' : '/register'}
                className="btn btn-primary"
              >
                <span>Get Your Reading</span>
                <ArrowRight size={17} />
              </Link>
              <a href="#features" className="btn btn-secondary">
                <Compass size={17} />
                <span>Explore Features</span>
              </a>
            </div>
            <div className="hero-trust-strip">
              <span>Vedic Planetary Placements</span>
              <span className="dot" />
              <span>Chaldean Name Numerology</span>
              <span className="dot" />
              <span>Personalized Written Dossier</span>
            </div>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="astrolabe-frame">
              <div className="astrolabe-ring astrolabe-outer" />
              <div className="astrolabe-ring astrolabe-middle" />
              <div className="astrolabe-ring astrolabe-inner" />
              <svg className="astrolabe-svg" viewBox="0 0 360 360" fill="none">
                <circle
                  cx="180"
                  cy="180"
                  r="142"
                  stroke="rgba(212, 175, 55, 0.35)"
                  strokeWidth="1"
                  strokeDasharray="3 6"
                />
                <circle cx="180" cy="180" r="105" stroke="rgba(245, 235, 214, 0.2)" strokeWidth="1" />
                <polygon
                  points="180,46 296,246 64,246"
                  stroke="rgba(212, 175, 55, 0.35)"
                  strokeWidth="1"
                  fill="none"
                />
                <polygon
                  points="180,314 296,114 64,114"
                  stroke="rgba(212, 175, 55, 0.25)"
                  strokeWidth="1"
                  fill="none"
                />
                <circle cx="180" cy="180" r="24" fill="rgba(212, 175, 55, 0.14)" stroke="#E5C46B" strokeWidth="1.2" />
                <path
                  d="M180 164L183.6 176.4L196 180L183.6 183.6L180 196L176.4 183.6L164 180L176.4 176.4L180 164Z"
                  fill="#F5EBD6"
                />
              </svg>
              <div className="astrolabe-badge astrolabe-badge-top">
                <Star size={13} />
                <span>Lahiri Sidereal</span>
              </div>
              <div className="astrolabe-badge astrolabe-badge-bottom">
                <Sparkles size={13} />
                <span>Chaldean Matrix</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="landing-section">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">Crafted For Founders & Seekers</span>
            <h2 className="section-title">Beyond Generic Horoscope Cards</h2>
            <p className="section-subtitle">
              Every Celestia reading brings together real astronomical coordinates, classical
              numerology math, and clear strategic guidance in a serene editorial format.
            </p>
          </div>

          <div className="features-grid">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <article key={feat.title} className="glass-panel feature-card">
                  <div className="feature-icon-wrap">
                    <Icon size={22} />
                  </div>
                  <h3>{feat.title}</h3>
                  <p>{feat.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="landing-section">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">The Consultation Process</span>
            <h2 className="section-title">From Birth Coordinates To Strategic Clarity</h2>
          </div>

          <div className="steps-grid">
            {STEPS.map((step) => (
              <div key={step.number} className="glass-panel-subtle step-card">
                <span className="step-number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SAMPLE REPORT PREVIEW */}
      <section id="sample-reading" className="landing-section">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">Editorial Consultation Format</span>
            <h2 className="section-title">A Glimpse Inside Your Written Report</h2>
            <p className="section-subtitle">
              Illustrative excerpt showing how Celestia presents your reading—flowing personal
              insight first, with raw planetary coordinates tucked cleanly into an appendix.
            </p>
          </div>

          <div className="glass-panel sample-report-card">
            <div className="sample-report-topbar">
              <div>
                <span className="sample-tag">Illustrative Sample Preview</span>
                <h3 className="sample-report-title">Your Business & Cosmic Outlook</h3>
              </div>
              <div className="sample-meta-pills">
                <span>Owner Root: 5 (Mercury)</span>
                <span>Brand Root: 6 (Venus)</span>
              </div>
            </div>

            <div className="celestial-divider">
              <Sparkles size={15} />
            </div>

            <div className="sample-report-body">
              <p className="sample-greeting">
                <strong>Hello Rahul Sharma,</strong>
                <br />
                Based on the birth details and business information you provided for{' '}
                <em>VedaRoots Herbal Hair Oil</em>, let’s explore the traditional astrological and
                numerological interpretations associated with your entrepreneurial journey.
              </p>

              <div className="sample-columns">
                <div className="sample-excerpt">
                  <h4>A. Personal Astrology & Leadership Style</h4>
                  <p>
                    With strong communicative and analytical themes highlighted in your chart, your
                    natural strength lies in translating traditional knowledge into clear,
                    trustworthy offerings for modern buyers. Rather than rushing into loud
                    discounts, you tend to build loyalty through thoughtful craftsmanship and steady
                    relationship-building.
                  </p>
                </div>

                <div className="sample-excerpt">
                  <h4>B. Chaldean Numerology Transparency</h4>
                  <p>
                    <strong>VEDAROOTS</strong> → V(6) + E(5) + D(4) + A(1) + R(2) + O(7) + O(7) +
                    T(4) + S(3) = <strong>Compound 39</strong> → 3 + 9 = 12 → 1 + 2 ={' '}
                    <strong>Root 3 (Jupiter)</strong>, traditionally linked with wisdom, organic
                    growth, and advisory trust.
                  </p>
                </div>
              </div>

              <div className="sample-highlight">
                <strong>E. Market Performance & Realism Note:</strong> While your brand’s Venus-
                and Jupiter-aligned themes resonate naturally with personal care rituals, astrology
                and numerology cannot scientifically predict sales, market demand, or profits. We
                pair these symbolic insights with concrete steps on formulation differentiation,
                repeat-purchase packaging, and competitor benchmarking.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DEMO TESTIMONIALS */}
      <section className="landing-section">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">Illustrative Demo Experiences</span>
            <h2 className="section-title">How Founders Use Celestia</h2>
            <p className="section-subtitle">
              The stories below are clearly marked demo illustrations demonstrating how different
              founders reflect on their Celestia consultations.
            </p>
          </div>

          <div className="testimonials-grid">
            {DEMO_TESTIMONIALS.map((item) => (
              <blockquote key={item.name} className="glass-panel testimonial-card">
                <span className="demo-badge">Demo Content</span>
                <p className="testimonial-quote">“{item.quote}”</p>
                <footer className="testimonial-author">
                  <strong>{item.name}</strong>
                  <span>{item.role}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="landing-section">
        <div className="container faq-container">
          <div className="section-header">
            <span className="eyebrow">Questions & Transparency</span>
            <h2 className="section-title">Frequently Asked Questions</h2>
          </div>

          <div className="faq-list">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className={`glass-panel-subtle faq-item ${isOpen ? 'open' : ''}`}>
                  <button
                    type="button"
                    className="faq-trigger"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                  >
                    <span>{item.q}</span>
                    <ChevronDown size={18} className="faq-chevron" />
                  </button>
                  {isOpen && <div className="faq-answer">{item.a}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="landing-section">
        <div className="container">
          <div className="glass-panel final-cta-banner">
            <span className="eyebrow">Begin Your Consultation</span>
            <h2>Ready To Read Your Personal & Business Outlook?</h2>
            <p>
              Create your private Celestia account in moments and generate a full six-part reading
              tailored to your chart, brand name, and business question.
            </p>
            <Link
              to={isAuthenticated ? '/consultation/new' : '/register'}
              className="btn btn-primary"
            >
              <span>{isAuthenticated ? 'Start New Consultation' : 'Get Your Reading'}</span>
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
