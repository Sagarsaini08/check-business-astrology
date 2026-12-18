import axios from 'axios';
import { env } from '../config/env.js';

const FREE_ASTROLOGY_BASE_URL = 'https://json.freeastrologyapi.com';

const ZODIAC_SIGNS = [
  'Aries',
  'Taurus',
  'Gemini',
  'Cancer',
  'Leo',
  'Virgo',
  'Libra',
  'Scorpio',
  'Sagittarius',
  'Capricorn',
  'Aquarius',
  'Pisces',
];

function ensureApiKey() {
  const key = (env.freeAstrologyApiKey || '').trim();
  if (!key || key === 'your_free_astrology_api_key_here') {
    const err = new Error(
      'Free Astrology API key is not configured on the server. Please set FREE_ASTROLOGY_API_KEY in server/.env.'
    );
    err.statusCode = 503;
    throw err;
  }
  return key;
}

function getAxiosErrorMessage(error, contextLabel) {
  if (error.response) {
    const status = error.response.status;
    const bodyMsg =
      error.response.data?.message ||
      error.response.data?.error ||
      error.response.statusText ||
      'Unexpected API response';
    const err = new Error(`${contextLabel} failed (HTTP ${status}): ${bodyMsg}`);
    err.statusCode = status === 401 || status === 403 ? 502 : status >= 400 && status < 500 ? 400 : 502;
    return err;
  }
  if (error.code === 'ECONNABORTED') {
    const err = new Error(`${contextLabel} timed out. Please try again shortly.`);
    err.statusCode = 504;
    return err;
  }
  const err = new Error(`${contextLabel} could not be reached: ${error.message}`);
  err.statusCode = 502;
  return err;
}

export async function geocodeLocation(locationName) {
  const apiKey = ensureApiKey();
  const query = String(locationName || '').trim();
  if (query.length < 2) {
    const err = new Error('Please enter a valid birthplace name to look up coordinates.');
    err.statusCode = 400;
    throw err;
  }

  try {
    const response = await axios.post(
      `${FREE_ASTROLOGY_BASE_URL}/geo-details`,
      { location: query },
      {
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
        },
        timeout: 12000,
      }
    );

    const raw = response.data;
    const candidates = Array.isArray(raw) ? raw : Array.isArray(raw?.output) ? raw.output : [];

    return candidates
      .filter((item) => item && typeof item.latitude === 'number' && typeof item.longitude === 'number')
      .map((item) => ({
        locationName: item.location_name || query,
        completeName: item.complete_name || item.location_name || query,
        country: item.country || '',
        latitude: Number(item.latitude),
        longitude: Number(item.longitude),
        timezoneOffset:
          item.timezone_offset !== undefined && item.timezone_offset !== null
            ? Number(item.timezone_offset)
            : null,
        timezoneName: item.timezone || '',
      }));
  } catch (error) {
    if (error.statusCode) throw error;
    throw getAxiosErrorMessage(error, 'Birthplace coordinate lookup');
  }
}

export function normalizePlanetaryOutput(rawData) {
  if (!rawData || typeof rawData !== 'object') {
    return [];
  }

  let planetMap = null;
  if (Array.isArray(rawData.output) && rawData.output.length > 0 && typeof rawData.output[0] === 'object') {
    planetMap = rawData.output[0];
  } else if (rawData.output && !Array.isArray(rawData.output) && typeof rawData.output === 'object') {
    planetMap = rawData.output;
  }

  if (!planetMap) {
    return [];
  }

  const normalized = [];
  for (const [key, value] of Object.entries(planetMap)) {
    if (!value || typeof value !== 'object') continue;
    const signNumRaw = value.current_sign ?? value.sign ?? null;
    const signNumber = signNumRaw !== null && !Number.isNaN(Number(signNumRaw)) ? Number(signNumRaw) : null;
    const signName =
      value.signName ||
      value.zodiac_sign_name ||
      (signNumber && signNumber >= 1 && signNumber <= 12 ? ZODIAC_SIGNS[signNumber - 1] : '');

    const houseRaw = value.house_number ?? value.house ?? null;
    const houseNumber = houseRaw !== null && !Number.isNaN(Number(houseRaw)) ? Number(houseRaw) : null;

    normalized.push({
      name: value.name || key,
      signNumber,
      signName: String(signName || ''),
      houseNumber,
      fullDegree:
        value.fullDegree !== undefined && value.fullDegree !== null ? Number(value.fullDegree) : null,
      normDegree:
        value.normDegree !== undefined && value.normDegree !== null ? Number(value.normDegree) : null,
      nakshatra: value.nakshatra ? String(value.nakshatra) : '',
      nakshatraLord: value.nakshatraLord ? String(value.nakshatraLord) : '',
      isRetro: String(value.isRetro).toLowerCase() === 'true' || value.isRetro === true,
    });
  }

  return normalized;
}

export async function fetchPlanetaryPositions({
  dateOfBirth,
  timeOfBirth,
  birthplace,
  latitude,
  longitude,
  timezone,
}) {
  const apiKey = ensureApiKey();

  let resolvedLat = latitude !== undefined && latitude !== '' && latitude !== null ? Number(latitude) : null;
  let resolvedLon = longitude !== undefined && longitude !== '' && longitude !== null ? Number(longitude) : null;
  let resolvedLocationName = birthplace;
  let resolvedTimezone = Number(timezone);

  if (resolvedLat === null || Number.isNaN(resolvedLat) || resolvedLon === null || Number.isNaN(resolvedLon)) {
    const matches = await geocodeLocation(birthplace);
    if (!matches.length) {
      const err = new Error(
        `Could not resolve geographic coordinates for "${birthplace}". Please include city and country or enter latitude and longitude manually.`
      );
      err.statusCode = 400;
      throw err;
    }
    const topMatch = matches[0];
    resolvedLat = topMatch.latitude;
    resolvedLon = topMatch.longitude;
    resolvedLocationName = topMatch.completeName || birthplace;
    if (Number.isNaN(resolvedTimezone) && topMatch.timezoneOffset !== null) {
      resolvedTimezone = topMatch.timezoneOffset;
    }
  }

  const [year, month, date] = String(dateOfBirth).split('-').map(Number);
  const [hours, minutes] = String(timeOfBirth).split(':').map(Number);

  const payload = {
    year,
    month,
    date,
    hours,
    minutes,
    seconds: 0,
    latitude: resolvedLat,
    longitude: resolvedLon,
    timezone: resolvedTimezone,
    config: {
      observation_point: 'topocentric',
      ayanamsha: 'lahiri',
      language: 'en',
    },
  };

  let endpointUsed = '/planets/extended';
  let responseData = null;

  try {
    const res = await axios.post(`${FREE_ASTROLOGY_BASE_URL}${endpointUsed}`, payload, {
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
      },
      timeout: 15000,
    });
    responseData = res.data;
  } catch (primaryError) {
    // If extended endpoint is unavailable for the plan/request, fall back once to /planets
    const status = primaryError?.response?.status;
    if (status === 404 || status === 400) {
      try {
        endpointUsed = '/planets';
        const fallbackRes = await axios.post(`${FREE_ASTROLOGY_BASE_URL}${endpointUsed}`, payload, {
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
          },
          timeout: 15000,
        });
        responseData = fallbackRes.data;
      } catch (fallbackError) {
        throw getAxiosErrorMessage(fallbackError, 'Free Astrology API planetary calculation');
      }
    } else {
      throw getAxiosErrorMessage(primaryError, 'Free Astrology API planetary calculation');
    }
  }

  const planets = normalizePlanetaryOutput(responseData);
  if (!planets.length) {
    const err = new Error(
      'Free Astrology API returned an unexpected response with no planetary placements. Please verify your birth inputs and API key.'
    );
    err.statusCode = 502;
    throw err;
  }

  return {
    provider: 'Free Astrology API (freeastrologyapi.com)',
    endpoint: endpointUsed,
    ayanamsha: 'lahiri',
    fetchedAt: new Date(),
    resolvedLocationName,
    latitude: resolvedLat,
    longitude: resolvedLon,
    timezone: resolvedTimezone,
    planets,
    rawResponse: responseData,
  };
}
