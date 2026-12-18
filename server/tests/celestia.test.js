import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {
  calculateBirthNumerology,
  calculateChaldeanName,
  computeConsultationNumerology,
} from '../utils/numerology.js';
import {
  validateConsultationInput,
  validateLoginInput,
  validateRegisterInput,
} from '../utils/validators.js';
import { signAuthToken, verifyAuthToken } from '../utils/jwt.js';
import { normalizePlanetaryOutput } from '../services/astrologyService.js';
import app from '../app.js';

test('Chaldean numerology maps letters and reduces compound numbers accurately', () => {
  // RAHUL: R(2) + A(1) + H(5) + U(6) + L(3) = 17 -> 1 + 7 = 8
  const rahul = calculateChaldeanName('Rahul');
  assert.equal(rahul.originalText, 'Rahul');
  assert.equal(rahul.compoundNumber, 17);
  assert.deepEqual(rahul.reductionSteps, [17, 8]);
  assert.equal(rahul.rootNumber, 8);
  assert.equal(rahul.planetaryRuler, 'Saturn (Shani)');

  // VEDAROOTS: V(6)+E(5)+D(4)+A(1)+R(2)+O(7)+O(7)+T(4)+S(3) = 39 -> 12 -> 3
  const veda = calculateChaldeanName('VedaRoots');
  assert.equal(veda.compoundNumber, 39);
  assert.deepEqual(veda.reductionSteps, [39, 12, 3]);
  assert.equal(veda.rootNumber, 3);
});

test('Birth and consultation numerology compute deterministic results', () => {
  const birth = calculateBirthNumerology('1992-08-29');
  // Day 29 -> 2 + 9 = 11 -> 2
  assert.equal(birth.birthNumber.value, 2);
  // 1+9+9+2+0+8+2+9 = 40 -> 4
  assert.equal(birth.destinyNumber.dateDigitsSum, 40);
  assert.equal(birth.destinyNumber.value, 4);

  const bundle = computeConsultationNumerology({
    ownerName: 'Rahul Sharma',
    productName: 'Herbal Hair Oil',
    brandName: 'VedaRoots',
    dateOfBirth: '1992-08-29',
  });
  assert.equal(bundle.system, 'Chaldean');
  assert.equal(bundle.ownerNameAnalysis.originalText, 'Rahul Sharma');
  assert.equal(bundle.productNameAnalysis.originalText, 'Herbal Hair Oil');
  assert.equal(bundle.brandNameAnalysis.originalText, 'VedaRoots');
});

test('Auth and consultation validators reject invalid inputs and accept valid ones', () => {
  const badReg = validateRegisterInput({ name: 'A', email: 'bad', password: '123' });
  assert.equal(badReg.isValid, false);
  assert.ok(badReg.errors.name);
  assert.ok(badReg.errors.email);
  assert.ok(badReg.errors.password);

  const goodLogin = validateLoginInput({ email: 'user@example.com', password: 'secretpassword' });
  assert.equal(goodLogin.isValid, true);

  const badConsult = validateConsultationInput({
    ownerName: 'R',
    dateOfBirth: 'not-a-date',
    timeOfBirth: '99:99',
    birthplace: '',
    timezone: 99,
    productName: '',
    brandName: '',
    businessCategory: '',
    businessDescription: 'short',
    mainQuestion: 'why?',
  });
  assert.equal(badConsult.isValid, false);
  assert.ok(badConsult.errors.ownerName);
  assert.ok(badConsult.errors.dateOfBirth);
  assert.ok(badConsult.errors.timeOfBirth);
  assert.ok(badConsult.errors.mainQuestion);
});

test('JWT signing and verification round-trip userId', () => {
  const token = signAuthToken('507f1f77bcf86cd799439011');
  const decoded = verifyAuthToken(token);
  assert.equal(decoded.userId, '507f1f77bcf86cd799439011');
});

test('normalizePlanetaryOutput parses Free Astrology API extended and array formats without fabrication', () => {
  const extendedSample = {
    statusCode: 200,
    output: {
      Ascendant: {
        name: 'Ascendant',
        sign: 4,
        signName: 'Cancer',
        house: 1,
        normDegree: 22.45,
        nakshatra: 'Ashlesha',
        nakshatraLord: 'Mercury',
        isRetro: 'false',
      },
      Saturn: {
        name: 'Saturn',
        sign: 9,
        signName: 'Sagittarius',
        house: 6,
        normDegree: 28.91,
        isRetro: 'true',
      },
    },
  };

  const parsedExtended = normalizePlanetaryOutput(extendedSample);
  assert.equal(parsedExtended.length, 2);
  assert.equal(parsedExtended[0].signName, 'Cancer');
  assert.equal(parsedExtended[0].nakshatra, 'Ashlesha');
  assert.equal(parsedExtended[1].isRetro, true);
  assert.equal(parsedExtended[1].nakshatra, '');

  const arraySample = {
    status: 200,
    output: [
      {
        Sun: {
          current_sign: 2,
          house_number: 11,
          normDegree: 15.1,
          isRetro: 'false',
        },
      },
    ],
  };

  const parsedArray = normalizePlanetaryOutput(arraySample);
  assert.equal(parsedArray.length, 1);
  assert.equal(parsedArray[0].name, 'Sun');
  assert.equal(parsedArray[0].signName, 'Taurus');
  assert.equal(parsedArray[0].houseNumber, 11);
});

test('Express API health check and protected route guards respond properly', async () => {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  try {
    const healthRes = await fetch(`http://127.0.0.1:${port}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.success, true);
    assert.equal(healthJson.service, 'Celestia API');

    const reportsRes = await fetch(`http://127.0.0.1:${port}/api/reports`);
    assert.equal(reportsRes.status, 401);

    const meRes = await fetch(`http://127.0.0.1:${port}/api/auth/me`);
    assert.equal(meRes.status, 401);

    const notFoundRes = await fetch(`http://127.0.0.1:${port}/api/nonexistent`);
    assert.equal(notFoundRes.status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
