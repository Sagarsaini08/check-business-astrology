import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Briefcase,
  Compass,
  MapPin,
  Search,
  Sparkles,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { extractApiError, reportService } from '../services/api.js';
import './ConsultationPage.css';

const TIMEZONE_OPTIONS = [
  { label: 'UTC -08:00 (PST / Los Angeles)', value: -8 },
  { label: 'UTC -07:00 (MST / Denver)', value: -7 },
  { label: 'UTC -06:00 (CST / Chicago)', value: -6 },
  { label: 'UTC -05:00 (EST / New York, Toronto)', value: -5 },
  { label: 'UTC -03:00 (BRT / Sao Paulo)', value: -3 },
  { label: 'UTC +00:00 (GMT / London)', value: 0 },
  { label: 'UTC +01:00 (CET / Paris, Berlin)', value: 1 },
  { label: 'UTC +02:00 (EET / Cairo, Athens)', value: 2 },
  { label: 'UTC +03:00 (MSK / Riyadh, Nairobi)', value: 3 },
  { label: 'UTC +04:00 (GST / Dubai)', value: 4 },
  { label: 'UTC +05:00 (PKT / Karachi)', value: 5 },
  { label: 'UTC +05:30 (IST / India, Sri Lanka)', value: 5.5 },
  { label: 'UTC +05:45 (NPT / Nepal)', value: 5.75 },
  { label: 'UTC +06:00 (BST / Dhaka)', value: 6 },
  { label: 'UTC +07:00 (ICT / Bangkok, Jakarta)', value: 7 },
  { label: 'UTC +08:00 (SGT / Singapore, Beijing)', value: 8 },
  { label: 'UTC +09:00 (JST / Tokyo, Seoul)', value: 9 },
  { label: 'UTC +10:00 (AEST / Sydney)', value: 10 },
  { label: 'UTC +12:00 (NZST / Auckland)', value: 12 },
];

const BUSINESS_CATEGORIES = [
  'Health, Beauty & Personal Care',
  'Food, Beverage & Wellness',
  'Fashion, Jewelry & Lifestyle',
  'Technology, Software & AI',
  'E-Commerce & Retail Brand',
  'Consulting, Coaching & Services',
  'Education & Publishing',
  'Real Estate & Architecture',
  'Finance & Advisory',
  'Art, Media & Entertainment',
  'Other',
];

const LOADING_MESSAGES = [
  'Computing transparent Chaldean numerology for your names...',
  'Retrieving Vedic planetary placements for your birth coordinates...',
  'Composing your six-chapter cosmic & business consultation...',
];

export default function ConsultationPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    ownerName: '',
    dateOfBirth: '',
    timeOfBirth: '',
    birthplace: '',
    latitude: '',
    longitude: '',
    timezone: 5.5,
    productName: '',
    brandName: '',
    businessCategory: 'Health, Beauty & Personal Care',
    businessDescription: '',
    launchDate: '',
    mainQuestion: '',
  });

  const [geoMatches, setGeoMatches] = useState([]);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoMessage, setGeoMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [generating, setGenerating] = useState(false);
  const [loadingStage, setLoadingStage] = useState(0);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        ownerName: prev.ownerName || user.name || '',
        dateOfBirth: prev.dateOfBirth || user.defaultBirthInfo?.dateOfBirth || '',
        timeOfBirth: prev.timeOfBirth || user.defaultBirthInfo?.timeOfBirth || '',
        birthplace: prev.birthplace || user.defaultBirthInfo?.birthplace || '',
        timezone:
          prev.timezone !== 5.5
            ? prev.timezone
            : user.defaultBirthInfo?.timezone ?? 5.5,
      }));
    }
  }, [user]);

  useEffect(() => {
    if (!generating) {
      setLoadingStage(0);
      return undefined;
    }
    const timer = setInterval(() => {
      setLoadingStage((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [generating]);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleLookupLocation = async () => {
    setGeoMessage('');
    setGeoMatches([]);
    if (!form.birthplace.trim() || form.birthplace.trim().length < 2) {
      setFieldErrors((prev) => ({ ...prev, birthplace: 'Enter a city or town name first.' }));
      return;
    }

    setGeoLoading(true);
    try {
      const data = await reportService.lookupLocation(form.birthplace.trim());
      if (!data.results?.length) {
        setGeoMessage('No exact coordinates matched. Try "City, Country" or enter latitude/longitude manually.');
      } else {
        setGeoMatches(data.results.slice(0, 4));
      }
    } catch (err) {
      const parsed = extractApiError(err, 'Coordinate lookup unavailable. You can still submit or enter coordinates manually.');
      setGeoMessage(parsed.message);
    } finally {
      setGeoLoading(false);
    }
  };

  const applyGeoMatch = (match) => {
    setForm((prev) => ({
      ...prev,
      birthplace: match.completeName || match.locationName,
      latitude: String(match.latitude),
      longitude: String(match.longitude),
      timezone: match.timezoneOffset !== null ? match.timezoneOffset : prev.timezone,
    }));
    setGeoMatches([]);
    setGeoMessage(`Coordinates applied: ${match.latitude.toFixed(4)}, ${match.longitude.toFixed(4)}`);
  };

  const validate = () => {
    const errs = {};
    if (form.ownerName.trim().length < 2) errs.ownerName = "Owner's full name is required.";
    if (!form.dateOfBirth) errs.dateOfBirth = 'Date of birth is required.';
    if (!form.timeOfBirth) errs.timeOfBirth = 'Time of birth is required.';
    if (form.birthplace.trim().length < 2) errs.birthplace = 'Birthplace is required.';

    if (form.latitude !== '' && (Number.isNaN(Number(form.latitude)) || Number(form.latitude) < -90 || Number(form.latitude) > 90)) {
      errs.latitude = 'Latitude must be between -90 and 90.';
    }
    if (form.longitude !== '' && (Number.isNaN(Number(form.longitude)) || Number(form.longitude) < -180 || Number(form.longitude) > 180)) {
      errs.longitude = 'Longitude must be between -180 and 180.';
    }

    if (form.productName.trim().length < 2) errs.productName = 'Product name is required.';
    if (form.brandName.trim().length < 2) errs.brandName = 'Brand name is required.';
    if (!form.businessCategory.trim()) errs.businessCategory = 'Business category is required.';
    if (form.businessDescription.trim().length < 15) {
      errs.businessDescription = 'Please describe your business in at least 15 characters.';
    }
    if (form.mainQuestion.trim().length < 10) {
      errs.mainQuestion = 'Please ask your main business question (at least 10 characters).';
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setGenerating(true);
    try {
      const selectedTz = TIMEZONE_OPTIONS.find((t) => Number(t.value) === Number(form.timezone));
      const payload = {
        ...form,
        timezone: Number(form.timezone),
        timezoneLabel: selectedTz ? selectedTz.label : `UTC ${form.timezone >= 0 ? '+' : ''}${form.timezone}`,
      };
      const data = await reportService.createReport(payload);
      navigate(`/reports/${data.report._id}`);
    } catch (err) {
      const parsed = extractApiError(
        err,
        'Unable to generate your consultation report. Please verify your entries and API configuration.'
      );
      setServerError(parsed.message);
      if (parsed.errors && Object.keys(parsed.errors).length > 0) {
        setFieldErrors(parsed.errors);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="consultation-page">
      {generating && (
        <div className="cosmic-loader-overlay" role="status" aria-live="polite">
          <div className="glass-panel cosmic-loader-card">
            <div className="cosmic-orb-spinner">
              <div className="orb-ring orb-ring-1" />
              <div className="orb-ring orb-ring-2" />
              <Sparkles size={28} className="orb-center-icon" />
            </div>
            <h2>Crafting Your Cosmic & Business Dossier</h2>
            <p className="cosmic-loader-stage">{LOADING_MESSAGES[loadingStage]}</p>
            <p className="cosmic-loader-sub">
              This personal consultation typically takes 10–25 seconds. Please do not refresh the page.
            </p>
          </div>
        </div>
      )}

      <div className="container consultation-container">
        <header className="consultation-header animate-fade-up">
          <span className="eyebrow">
            <Compass size={14} />
            <span>Personal Consultation Intake</span>
          </span>
          <h1>Prepare Your Celestia Reading</h1>
          <p>
            Share your birth particulars alongside your product, brand, and central business
            question. Our system pairs real Vedic planetary calculations and Chaldean numerology
            with an individualized written consultation.
          </p>
        </header>

        {serverError && (
          <div className="alert alert-error" style={{ marginBottom: '24px' }} role="alert">
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{serverError}</span>
          </div>
        )}

        <form className="consultation-form" onSubmit={handleSubmit} noValidate>
          {/* SECTION 1: PERSONAL INFO */}
          <section className="glass-panel form-section-card">
            <div className="form-section-title-row">
              <div className="section-badge-icon">
                <User size={20} />
              </div>
              <div>
                <h2>1. Personal Birth Information</h2>
                <p>Used to calculate your Sidereal (Lahiri) Vedic chart and birth numerology.</p>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group span-2">
                <label className="form-label" htmlFor="ownerName">
                  Owner&apos;s Full Name
                </label>
                <input
                  id="ownerName"
                  type="text"
                  className={`form-input ${fieldErrors.ownerName ? 'has-error' : ''}`}
                  placeholder="e.g., Rahul Sharma"
                  value={form.ownerName}
                  onChange={(e) => updateField('ownerName', e.target.value)}
                />
                {fieldErrors.ownerName && <span className="form-error">{fieldErrors.ownerName}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="dateOfBirth">
                  Date of Birth
                </label>
                <input
                  id="dateOfBirth"
                  type="date"
                  className={`form-input ${fieldErrors.dateOfBirth ? 'has-error' : ''}`}
                  value={form.dateOfBirth}
                  onChange={(e) => updateField('dateOfBirth', e.target.value)}
                />
                {fieldErrors.dateOfBirth && <span className="form-error">{fieldErrors.dateOfBirth}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="timeOfBirth">
                  Time of Birth (24-Hour)
                </label>
                <input
                  id="timeOfBirth"
                  type="time"
                  className={`form-input ${fieldErrors.timeOfBirth ? 'has-error' : ''}`}
                  value={form.timeOfBirth}
                  onChange={(e) => updateField('timeOfBirth', e.target.value)}
                />
                {fieldErrors.timeOfBirth && <span className="form-error">{fieldErrors.timeOfBirth}</span>}
              </div>

              <div className="form-group span-2">
                <label className="form-label" htmlFor="birthplace">
                  <span>Birthplace (City, State, Country)</span>
                  <span className="form-label-optional">Optional lookup for exact coordinates</span>
                </label>
                <div className="location-input-row">
                  <input
                    id="birthplace"
                    type="text"
                    className={`form-input ${fieldErrors.birthplace ? 'has-error' : ''}`}
                    placeholder="e.g., Jaipur, Rajasthan, India"
                    value={form.birthplace}
                    onChange={(e) => updateField('birthplace', e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm location-lookup-btn"
                    onClick={handleLookupLocation}
                    disabled={geoLoading}
                  >
                    <Search size={15} />
                    <span>{geoLoading ? 'Finding...' : 'Find Coordinates'}</span>
                  </button>
                </div>
                {fieldErrors.birthplace && <span className="form-error">{fieldErrors.birthplace}</span>}
                {geoMessage && <span className="form-hint" style={{ color: 'var(--gold-300)' }}>{geoMessage}</span>}

                {geoMatches.length > 0 && (
                  <div className="geo-results-list">
                    {geoMatches.map((m, idx) => (
                      <button
                        key={`${m.completeName}-${idx}`}
                        type="button"
                        className="geo-result-item"
                        onClick={() => applyGeoMatch(m)}
                      >
                        <MapPin size={15} />
                        <span>{m.completeName}</span>
                        <small>
                          {m.latitude.toFixed(2)}, {m.longitude.toFixed(2)}
                        </small>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="timezone">
                  Birth Timezone
                </label>
                <select
                  id="timezone"
                  className={`form-select ${fieldErrors.timezone ? 'has-error' : ''}`}
                  value={form.timezone}
                  onChange={(e) => updateField('timezone', Number(e.target.value))}
                >
                  {TIMEZONE_OPTIONS.map((tz) => (
                    <option key={tz.value} value={tz.value}>
                      {tz.label}
                    </option>
                  ))}
                </select>
                {fieldErrors.timezone && <span className="form-error">{fieldErrors.timezone}</span>}
              </div>

              <div className="form-grid-coords">
                <div className="form-group">
                  <label className="form-label" htmlFor="latitude">
                    <span>Latitude</span>
                    <span className="form-label-optional">Optional</span>
                  </label>
                  <input
                    id="latitude"
                    type="number"
                    step="any"
                    className={`form-input ${fieldErrors.latitude ? 'has-error' : ''}`}
                    placeholder="Auto-resolved if blank"
                    value={form.latitude}
                    onChange={(e) => updateField('latitude', e.target.value)}
                  />
                  {fieldErrors.latitude && <span className="form-error">{fieldErrors.latitude}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="longitude">
                    <span>Longitude</span>
                    <span className="form-label-optional">Optional</span>
                  </label>
                  <input
                    id="longitude"
                    type="number"
                    step="any"
                    className={`form-input ${fieldErrors.longitude ? 'has-error' : ''}`}
                    placeholder="Auto-resolved if blank"
                    value={form.longitude}
                    onChange={(e) => updateField('longitude', e.target.value)}
                  />
                  {fieldErrors.longitude && <span className="form-error">{fieldErrors.longitude}</span>}
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 2: BUSINESS INFO */}
          <section className="glass-panel form-section-card">
            <div className="form-section-title-row">
              <div className="section-badge-icon">
                <Briefcase size={20} />
              </div>
              <div>
                <h2>2. Product & Business Information</h2>
                <p>Analyzed via Chaldean name numerology and strategic AI consultation.</p>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="productName">
                  Product Name
                </label>
                <input
                  id="productName"
                  type="text"
                  className={`form-input ${fieldErrors.productName ? 'has-error' : ''}`}
                  placeholder="e.g., Keshya Herbal Hair Oil"
                  value={form.productName}
                  onChange={(e) => updateField('productName', e.target.value)}
                />
                {fieldErrors.productName && <span className="form-error">{fieldErrors.productName}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="brandName">
                  Brand Name
                </label>
                <input
                  id="brandName"
                  type="text"
                  className={`form-input ${fieldErrors.brandName ? 'has-error' : ''}`}
                  placeholder="e.g., VedaRoots Botanics"
                  value={form.brandName}
                  onChange={(e) => updateField('brandName', e.target.value)}
                />
                {fieldErrors.brandName && <span className="form-error">{fieldErrors.brandName}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="businessCategory">
                  Business Category
                </label>
                <select
                  id="businessCategory"
                  className={`form-select ${fieldErrors.businessCategory ? 'has-error' : ''}`}
                  value={form.businessCategory}
                  onChange={(e) => updateField('businessCategory', e.target.value)}
                >
                  {BUSINESS_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                {fieldErrors.businessCategory && (
                  <span className="form-error">{fieldErrors.businessCategory}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="launchDate">
                  <span>Business Launch Date</span>
                  <span className="form-label-optional">Optional</span>
                </label>
                <input
                  id="launchDate"
                  type="date"
                  className="form-input"
                  value={form.launchDate}
                  onChange={(e) => updateField('launchDate', e.target.value)}
                />
              </div>

              <div className="form-group span-2">
                <label className="form-label" htmlFor="businessDescription">
                  Business Description
                </label>
                <textarea
                  id="businessDescription"
                  rows={4}
                  className={`form-textarea ${fieldErrors.businessDescription ? 'has-error' : ''}`}
                  placeholder="Describe your product, target customers, pricing tier, and how you plan to sell (e.g., D2C online store, retail boutiques)..."
                  value={form.businessDescription}
                  onChange={(e) => updateField('businessDescription', e.target.value)}
                />
                {fieldErrors.businessDescription && (
                  <span className="form-error">{fieldErrors.businessDescription}</span>
                )}
              </div>

              <div className="form-group span-2">
                <label className="form-label" htmlFor="mainQuestion">
                  Your Main Business Question
                </label>
                <textarea
                  id="mainQuestion"
                  rows={3}
                  className={`form-textarea ${fieldErrors.mainQuestion ? 'has-error' : ''}`}
                  placeholder="e.g., Will my herbal hair oil brand perform well in the market?"
                  value={form.mainQuestion}
                  onChange={(e) => updateField('mainQuestion', e.target.value)}
                />
                {fieldErrors.mainQuestion && (
                  <span className="form-error">{fieldErrors.mainQuestion}</span>
                )}
              </div>
            </div>
          </section>

          <div className="consultation-submit-bar">
            <p className="consultation-ethics-note">
              Your consultation blends verified Vedic planetary data and Chaldean numerology with
              grounded business reflection—never fabricated coordinates or profit guarantees.
            </p>
            <button type="submit" className="btn btn-primary" disabled={generating}>
              <Sparkles size={17} />
              <span>Generate My Written Consultation</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
