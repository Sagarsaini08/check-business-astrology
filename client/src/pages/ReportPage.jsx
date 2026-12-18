import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Briefcase,
  ChevronDown,
  Compass,
  Hash,
  Lightbulb,
  Printer,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  User,
} from 'lucide-react';
import { extractApiError, reportService } from '../services/api.js';
import './ReportPage.css';

const SECTION_META = [
  { key: 'personalAstrology', id: 'section-personal', label: 'A. Personal Astrology Reading', icon: User },
  { key: 'nameNumerology', id: 'section-numerology', label: 'B. Name & Numerology Analysis', icon: Hash },
  { key: 'businessAstrology', id: 'section-business', label: 'C. Business Astrology', icon: Compass },
  { key: 'productBrandAnalysis', id: 'section-brand', label: 'D. Product & Brand Analysis', icon: Briefcase },
  { key: 'marketPerformanceOutlook', id: 'section-market', label: 'E. Market Performance Outlook', icon: TrendingUp },
  { key: 'recommendations', id: 'section-recommendations', label: 'F. Recommendations', icon: Lightbulb },
];

function renderParagraphs(text) {
  return String(text || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((paragraph, index) => (
      <p key={index} className="report-paragraph">
        {paragraph}
      </p>
    ));
}

function NumerologyLedgerCard({ title, analysis }) {
  if (!analysis) return null;
  const letterChain = analysis.letterBreakdown
    ?.map((item) => `${item.char}(${item.value})`)
    .join(' + ');

  return (
    <div className="numerology-ledger-item">
      <div className="ledger-head">
        <span className="ledger-label">{title}</span>
        <span className="ledger-root-badge">
          Root {analysis.rootNumber} · {analysis.planetaryRuler}
        </span>
      </div>
      <div className="ledger-spelling">
        Spelling Analyzed: <strong>{analysis.originalText}</strong>
      </div>
      <div className="ledger-math">{letterChain}</div>
      <div className="ledger-summary">
        <span>
          Compound: <strong>{analysis.compoundNumber}</strong>
        </span>
        <span>
          Reduction: <strong>{analysis.reductionSteps?.join(' → ')}</strong>
        </span>
      </div>
    </div>
  );
}

export default function ReportPage() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showTechnical, setShowTechnical] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await reportService.getReportById(id);
        if (active) setReport(data.report);
      } catch (err) {
        if (active) {
          setError(extractApiError(err, 'Unable to load this consultation report.').message);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  const handlePrintPdf = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="report-state-box">
        <div className="report-spinner" />
        <p>Opening your consultation dossier...</p>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="container" style={{ padding: '64px 24px', maxWidth: '640px' }}>
        <div className="alert alert-error">
          <AlertCircle size={20} />
          <div>
            <strong>Could not open report</strong>
            <p style={{ marginTop: '4px' }}>{error || 'Report not found.'}</p>
          </div>
        </div>
        <Link to="/dashboard" className="btn btn-secondary" style={{ marginTop: '20px' }}>
          <ArrowLeft size={16} />
          <span>Return to Dashboard</span>
        </Link>
      </div>
    );
  }

  const { personalInfo, businessInfo, numerology, astrology, reportContent } = report;
  const formattedDate = new Date(report.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="report-page">
      <div className="reading-container">
        {/* Top Action Bar */}
        <div className="report-topbar no-print">
          <Link to="/dashboard" className="btn btn-ghost btn-sm">
            <ArrowLeft size={16} />
            <span>Back to Dashboard</span>
          </Link>
          <div className="report-topbar-actions">
            <button type="button" className="btn btn-secondary btn-sm" onClick={handlePrintPdf}>
              <Printer size={16} />
              <span>Print / Save as PDF</span>
            </button>
          </div>
        </div>

        <div className="report-layout">
          {/* Sticky Table of Contents */}
          <aside className="report-toc-sidebar no-print" aria-label="Table of contents">
            <div className="glass-panel toc-card">
              <div className="toc-header">
                <BookOpen size={16} />
                <span>Table of Contents</span>
              </div>
              <nav className="toc-links">
                <a href="#section-overview" className="toc-link">
                  Consultation Overview
                </a>
                {SECTION_META.map((sec) => (
                  <a key={sec.id} href={`#${sec.id}`} className="toc-link">
                    {sec.label}
                  </a>
                ))}
                <a href="#section-technical" className="toc-link toc-link-muted">
                  Technical Planetary Appendix
                </a>
              </nav>
            </div>
          </aside>

          {/* Main Editorial Paper */}
          <article className="glass-panel report-paper">
            <header id="section-overview" className="report-header">
              <span className="eyebrow">
                <Sparkles size={14} />
                <span>Celestia Personal Consultation · {formattedDate}</span>
              </span>

              <h1 className="report-main-title">
                {reportContent?.title || 'Your Business & Cosmic Outlook'}
              </h1>

              <div className="report-meta-strip">
                <div>
                  <span className="meta-k">Client</span>
                  <span className="meta-v">{personalInfo.ownerName}</span>
                </div>
                <div>
                  <span className="meta-k">Brand &amp; Product</span>
                  <span className="meta-v">
                    {businessInfo.brandName} — {businessInfo.productName}
                  </span>
                </div>
                <div>
                  <span className="meta-k">Birth Details</span>
                  <span className="meta-v">
                    {personalInfo.dateOfBirth} at {personalInfo.timeOfBirth} (
                    {personalInfo.resolvedLocationName || personalInfo.birthplace})
                  </span>
                </div>
              </div>

              <div className="report-question-callout report-highlight-box">
                <span className="question-label">Your Central Question</span>
                <p>“{businessInfo.mainQuestion}”</p>
              </div>
            </header>

            <div className="celestial-divider">
              <Sparkles size={15} />
            </div>

            {/* Greeting & Executive Summary */}
            <section className="report-intro-block">
              {renderParagraphs(reportContent?.greeting)}
              {reportContent?.executiveSummary && (
                <div className="report-executive-summary">
                  {renderParagraphs(reportContent.executiveSummary)}
                </div>
              )}
            </section>

            {/* Six Core Written Sections */}
            {SECTION_META.map((secMeta) => {
              const sectionData = reportContent?.sections?.[secMeta.key];
              if (!sectionData) return null;
              const Icon = secMeta.icon;

              return (
                <section key={secMeta.key} id={secMeta.id} className="report-chapter">
                  <div className="celestial-divider">
                    <Icon size={16} />
                  </div>

                  <h2 className="chapter-heading">{sectionData.heading || secMeta.label}</h2>

                  {sectionData.keyInsights?.length > 0 && (
                    <div className="chapter-insights report-highlight-box">
                      <h3>Key Consultation Insights</h3>
                      <ul>
                        {sectionData.keyInsights.map((insight, i) => (
                          <li key={i}>{insight}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="chapter-prose">{renderParagraphs(sectionData.narrative)}</div>

                  {/* Transparent Chaldean Calculation Ledger right inside Section B */}
                  {secMeta.key === 'nameNumerology' && numerology && (
                    <div className="numerology-ledger">
                      <h3 className="ledger-title">Transparent Chaldean Numerology Breakdown</h3>
                      <div className="ledger-grid">
                        <NumerologyLedgerCard
                          title="Owner Name"
                          analysis={numerology.ownerNameAnalysis}
                        />
                        <NumerologyLedgerCard
                          title="Product Name"
                          analysis={numerology.productNameAnalysis}
                        />
                        <NumerologyLedgerCard
                          title="Brand Name"
                          analysis={numerology.brandNameAnalysis}
                        />
                      </div>
                      {numerology.birthNumber && numerology.destinyNumber && (
                        <div className="birth-numbers-bar">
                          <span>
                            Birth Number (Day {numerology.birthNumber.day}):{' '}
                            <strong>
                              {numerology.birthNumber.value} ({numerology.birthNumber.planetaryRuler})
                            </strong>
                          </span>
                          <span>
                            Destiny Number (Date Sum {numerology.destinyNumber.dateDigitsSum}):{' '}
                            <strong>
                              {numerology.destinyNumber.value} ({numerology.destinyNumber.planetaryRuler})
                            </strong>
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </section>
              );
            })}

            {/* Disclaimer */}
            <div className="report-disclaimer-box">
              <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <p>{reportContent?.disclaimer}</p>
            </div>

            {/* Expandable Technical Appendix */}
            <section id="section-technical" className="technical-appendix">
              <button
                type="button"
                className="technical-toggle"
                onClick={() => setShowTechnical((prev) => !prev)}
                aria-expanded={showTechnical}
              >
                <div>
                  <strong>Technical Planetary Data &amp; Original API Record</strong>
                  <span>
                    Verified {astrology?.ayanamsha || 'lahiri'} sidereal placements from{' '}
                    {astrology?.provider || 'Free Astrology API'}
                  </span>
                </div>
                <ChevronDown
                  size={20}
                  style={{
                    transform: showTechnical ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.25s ease',
                  }}
                />
              </button>

              {showTechnical && (
                <div className="technical-body">
                  <div className="technical-meta-grid">
                    <div>
                      <span>Coordinates Used</span>
                      <strong>
                        {personalInfo.latitude?.toFixed(4)}, {personalInfo.longitude?.toFixed(4)}
                      </strong>
                    </div>
                    <div>
                      <span>Timezone Offset</span>
                      <strong>
                        UTC {personalInfo.timezone >= 0 ? `+${personalInfo.timezone}` : personalInfo.timezone}
                      </strong>
                    </div>
                    <div>
                      <span>API Endpoint</span>
                      <strong>{astrology?.endpoint || '/planets/extended'}</strong>
                    </div>
                  </div>

                  {astrology?.planets?.length > 0 && (
                    <div className="planets-table-wrap">
                      <table className="planets-table">
                        <thead>
                          <tr>
                            <th>Body</th>
                            <th>Sign</th>
                            <th>House</th>
                            <th>Degree</th>
                            <th>Nakshatra</th>
                            <th>Retrograde</th>
                          </tr>
                        </thead>
                        <tbody>
                          {astrology.planets.map((p) => (
                            <tr key={p.name}>
                              <td>{p.name}</td>
                              <td>{p.signName || (p.signNumber ? `Sign ${p.signNumber}` : '—')}</td>
                              <td>{p.houseNumber ?? '—'}</td>
                              <td>{p.normDegree !== null ? `${p.normDegree.toFixed(2)}°` : '—'}</td>
                              <td>
                                {p.nakshatra
                                  ? `${p.nakshatra}${p.nakshatraLord ? ` (${p.nakshatraLord})` : ''}`
                                  : '—'}
                              </td>
                              <td>{p.isRetro ? 'Yes' : 'No'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  <div className="raw-json-block">
                    <h4>Original Astrology API Response</h4>
                    <pre>{JSON.stringify(astrology?.rawResponse || {}, null, 2)}</pre>
                  </div>
                </div>
              )}
            </section>
          </article>
        </div>
      </div>
    </div>
  );
}
