import mongoose from 'mongoose';

const reportSectionSchema = new mongoose.Schema(
  {
    heading: { type: String, required: true },
    keyInsights: [{ type: String }],
    narrative: { type: String, required: true },
  },
  { _id: false }
);

const numerologyNameSchema = new mongoose.Schema(
  {
    originalText: { type: String, required: true },
    cleanedCharacters: { type: String, required: true },
    letterBreakdown: [
      {
        char: { type: String, required: true },
        value: { type: Number, required: true },
      },
    ],
    wordTotals: [
      {
        word: { type: String },
        sum: { type: Number },
      },
    ],
    compoundNumber: { type: Number, required: true },
    reductionSteps: [{ type: Number }],
    rootNumber: { type: Number, required: true },
    planetaryRuler: { type: String, required: true },
    traditionalKeywords: [{ type: String }],
  },
  { _id: false }
);

const planetEntrySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    signNumber: { type: Number, default: null },
    signName: { type: String, default: '' },
    houseNumber: { type: Number, default: null },
    fullDegree: { type: Number, default: null },
    normDegree: { type: Number, default: null },
    nakshatra: { type: String, default: '' },
    nakshatraLord: { type: String, default: '' },
    isRetro: { type: Boolean, default: false },
  },
  { _id: false }
);

const reportSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    personalInfo: {
      ownerName: { type: String, required: true, trim: true },
      dateOfBirth: { type: String, required: true },
      timeOfBirth: { type: String, required: true },
      birthplace: { type: String, required: true, trim: true },
      resolvedLocationName: { type: String, default: '' },
      latitude: { type: Number, required: true },
      longitude: { type: Number, required: true },
      timezone: { type: Number, required: true },
      timezoneLabel: { type: String, default: '' },
    },
    businessInfo: {
      productName: { type: String, required: true, trim: true },
      brandName: { type: String, required: true, trim: true },
      businessCategory: { type: String, required: true, trim: true },
      businessDescription: { type: String, required: true, trim: true },
      launchDate: { type: String, default: '' },
      mainQuestion: { type: String, required: true, trim: true },
    },
    numerology: {
      system: { type: String, default: 'Chaldean' },
      ownerNameAnalysis: numerologyNameSchema,
      productNameAnalysis: numerologyNameSchema,
      brandNameAnalysis: numerologyNameSchema,
      birthNumber: {
        day: Number,
        value: Number,
        planetaryRuler: String,
      },
      destinyNumber: {
        dateDigitsSum: Number,
        value: Number,
        planetaryRuler: String,
      },
    },
    astrology: {
      provider: { type: String, default: 'Free Astrology API (freeastrologyapi.com)' },
      endpoint: { type: String, default: '' },
      ayanamsha: { type: String, default: 'lahiri' },
      fetchedAt: { type: Date, default: Date.now },
      planets: [planetEntrySchema],
      rawResponse: { type: mongoose.Schema.Types.Mixed, required: true },
    },
    reportContent: {
      title: { type: String, required: true },
      greeting: { type: String, required: true },
      executiveSummary: { type: String, required: true },
      sections: {
        personalAstrology: reportSectionSchema,
        nameNumerology: reportSectionSchema,
        businessAstrology: reportSectionSchema,
        productBrandAnalysis: reportSectionSchema,
        marketPerformanceOutlook: reportSectionSchema,
        recommendations: reportSectionSchema,
      },
      disclaimer: { type: String, required: true },
      modelUsed: { type: String, required: true },
    },
  },
  {
    timestamps: true,
  }
);

reportSchema.index({ user: 1, createdAt: -1 });

const Report = mongoose.model('Report', reportSchema);
export default Report;
