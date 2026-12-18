import { GoogleGenAI, Type } from '@google/genai';
import { env } from '../config/env.js';

const SECTION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    heading: { type: Type.STRING },
    keyInsights: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    narrative: { type: Type.STRING },
  },
  required: ['heading', 'keyInsights', 'narrative'],
};

const REPORT_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    executiveSummary: { type: Type.STRING },
    personalAstrology: SECTION_SCHEMA,
    nameNumerology: SECTION_SCHEMA,
    businessAstrology: SECTION_SCHEMA,
    productBrandAnalysis: SECTION_SCHEMA,
    marketPerformanceOutlook: SECTION_SCHEMA,
    recommendations: SECTION_SCHEMA,
    disclaimer: { type: Type.STRING },
  },
  required: [
    'executiveSummary',
    'personalAstrology',
    'nameNumerology',
    'businessAstrology',
    'productBrandAnalysis',
    'marketPerformanceOutlook',
    'recommendations',
    'disclaimer',
  ],
};

function formatBreakdownText(analysis) {
  const letters = analysis.letterBreakdown.map((item) => `${item.char}(${item.value})`).join(' + ');
  const words = analysis.wordTotals.map((w) => `${w.word}=${w.sum}`).join(', ');
  return [
    `Original Spelling: "${analysis.originalText}"`,
    `Cleaned Letters: ${analysis.cleanedCharacters}`,
    `Letter-by-Letter Chaldean Sum: ${letters} = ${analysis.compoundNumber}`,
    `Word Subtotals: ${words}`,
    `Compound Number: ${analysis.compoundNumber}`,
    `Reduction Steps: ${analysis.reductionSteps.join(' -> ')}`,
    `Root Number: ${analysis.rootNumber} (Traditional Ruler: ${analysis.planetaryRuler})`,
    `Traditional Keywords: ${analysis.traditionalKeywords.join(', ')}`,
  ].join('\n');
}

function formatPlanetarySummary(planets) {
  return planets
    .map((p) => {
      const parts = [
        `${p.name}: Sign=${p.signName || `Sign #${p.signNumber}`}`,
        p.houseNumber !== null ? `House=${p.houseNumber}` : null,
        p.normDegree !== null ? `Degree=${p.normDegree.toFixed(2)}°` : null,
        p.nakshatra ? `Nakshatra=${p.nakshatra}${p.nakshatraLord ? ` (Lord: ${p.nakshatraLord})` : ''}` : null,
        `Retrograde=${p.isRetro ? 'Yes' : 'No'}`,
      ].filter(Boolean);
      return `- ${parts.join(' | ')}`;
    })
    .join('\n');
}

function buildConsultantPrompt({ personalInfo, businessInfo, numerology, astrology }) {
  return `You are Celestia's senior personal Vedic astrology, Chaldean numerology, and business strategy consultant.
Write a deeply personalized, warm, authoritative, and easy-to-understand consultation report in fluent English for ${personalInfo.ownerName}.

CRITICAL INTEGRITY & ACCURACY RULES:
1. Only reference planetary placements, signs, houses, degrees, nakshatras, and retrograde states that are explicitly listed under VERIFIED VEDIC PLANETARY DATA below. If a field (like nakshatra or house) is not present for a planet, do NOT invent or guess it.
2. Only use the EXACT Chaldean numerology letters, spelling, compound numbers, reduction steps, and root numbers provided under VERIFIED CHALDEAN NUMEROLOGY CALCULATIONS below. Show the calculations transparently in Section B with exact spelling.
3. Never guarantee profits, commercial success, failure, or specific future events.
4. In Section E (Market Performance Outlook), explicitly and clearly explain that astrology and numerology are traditional reflective frameworks and cannot scientifically predict sales, market demand, profits, or business outcomes.
5. Write in rich, flowing, readable consultation prose (multiple thoughtful paragraphs per section separated by blank lines \\n\\n). Do NOT turn the main report into a dry table of planetary coordinates—interpret what the placements mean for the person and their venture in human language.
6. Each section's "keyInsights" array should contain 3 to 4 crisp, memorable 1-sentence takeaways.

CLIENT PERSONAL DETAILS:
- Owner's Full Name: ${personalInfo.ownerName}
- Date of Birth: ${personalInfo.dateOfBirth}
- Time of Birth: ${personalInfo.timeOfBirth}
- Birthplace: ${personalInfo.resolvedLocationName || personalInfo.birthplace} (Lat: ${personalInfo.latitude}, Lon: ${personalInfo.longitude}, UTC Offset: ${personalInfo.timezone >= 0 ? `+${personalInfo.timezone}` : personalInfo.timezone})

VERIFIED VEDIC PLANETARY DATA (Ayanamsha: ${astrology.ayanamsha}, Provider: ${astrology.provider}):
${formatPlanetarySummary(astrology.planets)}

VERIFIED CHALDEAN NUMEROLOGY CALCULATIONS:
[Owner Name Analysis]
${formatBreakdownText(numerology.ownerNameAnalysis)}

[Product Name Analysis]
${formatBreakdownText(numerology.productNameAnalysis)}

[Brand Name Analysis]
${formatBreakdownText(numerology.brandNameAnalysis)}

[Birth & Destiny Numbers]
- Birth Number (Day ${numerology.birthNumber.day}): ${numerology.birthNumber.value} (${numerology.birthNumber.planetaryRuler})
- Destiny / Life Path Number (Sum ${numerology.destinyNumber.dateDigitsSum}): ${numerology.destinyNumber.value} (${numerology.destinyNumber.planetaryRuler})

PRODUCT & BUSINESS DETAILS:
- Product Name: ${businessInfo.productName}
- Brand Name: ${businessInfo.brandName}
- Business Category: ${businessInfo.businessCategory}
- Business Description: ${businessInfo.businessDescription}
- Planned / Actual Launch Date: ${businessInfo.launchDate || 'Not specified'}
- Client's Main Question: "${businessInfo.mainQuestion}"

REQUIRED REPORT SECTIONS (follow exact keys in JSON output):
1. executiveSummary: 2 warm paragraphs welcoming ${personalInfo.ownerName} and summarizing the overarching cosmic & strategic theme connecting their chart, names, and ${businessInfo.brandName}.
2. personalAstrology (Heading: "A. Personal Astrology Reading"):
   - Personality interpretation, strengths and weaknesses, work and leadership style, and traditional astrological interpretation of the verified planetary placements (Ascendant, Sun, Moon, Mercury, etc. as available).
3. nameNumerology (Heading: "B. Name & Numerology Analysis"):
   - Owner's name, product name, and brand name analysis using the exact Chaldean calculations above. Show the letter breakdown, compound number, reduction, and root number transparently with consistent spelling, plus traditional symbolic interpretation of both compound and root numbers.
4. businessAstrology (Heading: "C. Business Astrology"):
   - Business-related planetary interpretations (e.g., 10th house/career, 2nd/11th wealth/networks, Mercury/Jupiter/Saturn/Venus themes as verified in the data), entrepreneurial strengths, traditional indicators associated with career & business, possible challenges, and opportunities for self-reflection.
5. productBrandAnalysis (Heading: "D. Product & Brand Analysis"):
   - Product-name interpretation, brand-name interpretation, symbolic compatibility between ${personalInfo.ownerName} (${numerology.ownerNameAnalysis.rootNumber}) and ${businessInfo.brandName} (${numerology.brandNameAnalysis.rootNumber}) / ${businessInfo.productName} (${numerology.productNameAnalysis.rootNumber}), brand positioning suggestions, and traditional numerological interpretation.
6. marketPerformanceOutlook (Heading: "E. Market Performance Outlook"):
   - Answer "${businessInfo.mainQuestion}" directly in natural language. Discuss potential opportunities, competition-related challenges, branding and marketing considerations, customer attraction themes, business growth considerations, and areas requiring careful planning. Explicitly state that astrology and numerology cannot scientifically predict sales, market demand, profits, or business success.
7. recommendations (Heading: "F. Recommendations"):
   - Practical business suggestions, product development considerations, marketing strategy suggestions, customer research ideas, pricing and competitor analysis steps, and optional traditional astrology-based reflection. Never guarantee profits or outcomes.
8. disclaimer: Concise ethical disclaimer noting that this consultation blends traditional Vedic astrology and Chaldean numerology with general business reflection and is not financial, legal, or scientific market forecasting.`;
}

function ensureGeminiKey() {
  const key = (env.geminiApiKey || '').trim();
  if (!key || key === 'your_gemini_api_key_here') {
    const err = new Error(
      'Google Gemini API key is not configured on the server. Please set GEMINI_API_KEY in server/.env.'
    );
    err.statusCode = 503;
    throw err;
  }
  return key;
}

export async function generateConsultationReport({ personalInfo, businessInfo, numerology, astrology }) {
  const apiKey = ensureGeminiKey();
  const ai = new GoogleGenAI({ apiKey });
  const modelName = env.geminiModel || 'gemini-2.5-flash';

  const prompt = buildConsultantPrompt({
    personalInfo,
    businessInfo,
    numerology,
    astrology,
  });

  let rawText = '';
  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        temperature: 0.7,
        responseMimeType: 'application/json',
        responseSchema: REPORT_RESPONSE_SCHEMA,
      },
    });

    rawText = response?.text || '';
  } catch (error) {
    const message = error?.message || 'Unknown Gemini API error';
    const err = new Error(`AI consultation generation failed: ${message}`);
    err.statusCode = error?.status === 401 || error?.status === 403 ? 502 : 502;
    throw err;
  }

  let parsed;
  try {
    const cleaned = rawText
      .trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '');
    parsed = JSON.parse(cleaned);
  } catch {
    const err = new Error('AI returned an invalid report format. Please try generating your reading again.');
    err.statusCode = 502;
    throw err;
  }

  const normalizeSection = (sec, fallbackHeading) => ({
    heading: sec?.heading || fallbackHeading,
    keyInsights: Array.isArray(sec?.keyInsights) ? sec.keyInsights.filter(Boolean).slice(0, 5) : [],
    narrative: String(sec?.narrative || '').trim() || 'Section narrative was unavailable.',
  });

  return {
    title: 'Your Business & Cosmic Outlook',
    greeting: `Hello ${personalInfo.ownerName},\n\nBased on the birth details and business information you provided, let's explore the traditional astrological and numerological interpretations associated with your personal journey and ${businessInfo.brandName}.`,
    executiveSummary: String(parsed.executiveSummary || '').trim(),
    sections: {
      personalAstrology: normalizeSection(parsed.personalAstrology, 'A. Personal Astrology Reading'),
      nameNumerology: normalizeSection(parsed.nameNumerology, 'B. Name & Numerology Analysis'),
      businessAstrology: normalizeSection(parsed.businessAstrology, 'C. Business Astrology'),
      productBrandAnalysis: normalizeSection(parsed.productBrandAnalysis, 'D. Product & Brand Analysis'),
      marketPerformanceOutlook: normalizeSection(
        parsed.marketPerformanceOutlook,
        'E. Market Performance Outlook'
      ),
      recommendations: normalizeSection(parsed.recommendations, 'F. Recommendations'),
    },
    disclaimer:
      String(parsed.disclaimer || '').trim() ||
      'Traditional astrology and numerology offer symbolic frameworks for reflection and cannot scientifically predict sales, market demand, profits, or business outcomes.',
    modelUsed: modelName,
  };
}
