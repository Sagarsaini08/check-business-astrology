import Report from '../models/Report.js';
import { fetchPlanetaryPositions, geocodeLocation } from '../services/astrologyService.js';
import { generateConsultationReport } from '../services/geminiService.js';
import { computeConsultationNumerology } from '../utils/numerology.js';
import { validateConsultationInput } from '../utils/validators.js';

export async function lookupLocation(req, res, next) {
  try {
    const { location } = req.body || {};
    const results = await geocodeLocation(location);

    return res.status(200).json({
      success: true,
      results,
    });
  } catch (error) {
    return next(error);
  }
}

export async function createReport(req, res, next) {
  try {
    const payload = req.body || {};
    const { isValid, errors } = validateConsultationInput(payload);

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Please review the highlighted consultation fields.',
        errors,
      });
    }

    const personalInfo = {
      ownerName: payload.ownerName.trim(),
      dateOfBirth: payload.dateOfBirth.trim(),
      timeOfBirth: payload.timeOfBirth.trim(),
      birthplace: payload.birthplace.trim(),
      latitude:
        payload.latitude !== undefined && payload.latitude !== '' && payload.latitude !== null
          ? Number(payload.latitude)
          : undefined,
      longitude:
        payload.longitude !== undefined && payload.longitude !== '' && payload.longitude !== null
          ? Number(payload.longitude)
          : undefined,
      timezone: Number(payload.timezone),
      timezoneLabel: payload.timezoneLabel ? String(payload.timezoneLabel).trim() : '',
    };

    const businessInfo = {
      productName: payload.productName.trim(),
      brandName: payload.brandName.trim(),
      businessCategory: payload.businessCategory.trim(),
      businessDescription: payload.businessDescription.trim(),
      launchDate: payload.launchDate ? String(payload.launchDate).trim() : '',
      mainQuestion: payload.mainQuestion.trim(),
    };

    // 1. Deterministic Chaldean Numerology Calculations
    const numerology = computeConsultationNumerology({
      ownerName: personalInfo.ownerName,
      productName: businessInfo.productName,
      brandName: businessInfo.brandName,
      dateOfBirth: personalInfo.dateOfBirth,
    });

    // 2. Real Vedic Astrology API Lookup (never fabricated)
    const astrologyData = await fetchPlanetaryPositions({
      dateOfBirth: personalInfo.dateOfBirth,
      timeOfBirth: personalInfo.timeOfBirth,
      birthplace: personalInfo.birthplace,
      latitude: personalInfo.latitude,
      longitude: personalInfo.longitude,
      timezone: personalInfo.timezone,
    });

    const enrichedPersonalInfo = {
      ...personalInfo,
      resolvedLocationName: astrologyData.resolvedLocationName || personalInfo.birthplace,
      latitude: astrologyData.latitude,
      longitude: astrologyData.longitude,
      timezone: astrologyData.timezone,
    };

    // 3. Personalized AI Consultant Report via Google Gemini
    const reportContent = await generateConsultationReport({
      personalInfo: enrichedPersonalInfo,
      businessInfo,
      numerology,
      astrology: astrologyData,
    });

    // 4. Persist Report in MongoDB
    const savedReport = await Report.create({
      user: req.user._id,
      personalInfo: enrichedPersonalInfo,
      businessInfo,
      numerology,
      astrology: {
        provider: astrologyData.provider,
        endpoint: astrologyData.endpoint,
        ayanamsha: astrologyData.ayanamsha,
        fetchedAt: astrologyData.fetchedAt,
        planets: astrologyData.planets,
        rawResponse: astrologyData.rawResponse,
      },
      reportContent,
    });

    return res.status(201).json({
      success: true,
      message: 'Your personalized Celestia consultation report is ready.',
      report: savedReport,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getReports(req, res, next) {
  try {
    const reports = await Report.find({ user: req.user._id })
      .select(
        'personalInfo.ownerName personalInfo.birthplace businessInfo reportContent.title reportContent.executiveSummary numerology.ownerNameAnalysis.rootNumber numerology.brandNameAnalysis.rootNumber createdAt updatedAt'
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      reports,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getReportById(req, res, next) {
  try {
    const report = await Report.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Consultation report not found.',
      });
    }

    return res.status(200).json({
      success: true,
      report,
    });
  } catch (error) {
    return next(error);
  }
}

export async function deleteReport(req, res, next) {
  try {
    const deleted = await Report.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Consultation report not found or already deleted.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Consultation report deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
}
