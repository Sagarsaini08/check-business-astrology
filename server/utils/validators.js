export function validateRegisterInput({ name, email, password }) {
  const errors = {};

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  } else if (name.trim().length > 100) {
    errors.name = 'Full name cannot exceed 100 characters.';
  }

  if (!email || typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email.trim())) {
    errors.email = 'Please provide a valid email address.';
  }

  if (!password || typeof password !== 'string' || password.length < 8) {
    errors.password = 'Password must be at least 8 characters long.';
  } else if (password.length > 128) {
    errors.password = 'Password cannot exceed 128 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateLoginInput({ email, password }) {
  const errors = {};

  if (!email || typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password || typeof password !== 'string' || password.length === 0) {
    errors.password = 'Password is required.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateConsultationInput(payload) {
  const errors = {};
  const {
    ownerName,
    dateOfBirth,
    timeOfBirth,
    birthplace,
    timezone,
    latitude,
    longitude,
    productName,
    brandName,
    businessCategory,
    businessDescription,
    launchDate,
    mainQuestion,
  } = payload || {};

  if (!ownerName || String(ownerName).trim().length < 2) {
    errors.ownerName = "Owner's full name is required (at least 2 characters).";
  }

  if (!dateOfBirth || !/^\d{4}-\d{2}-\d{2}$/.test(String(dateOfBirth).trim())) {
    errors.dateOfBirth = 'Valid date of birth (YYYY-MM-DD) is required.';
  } else {
    const parsed = new Date(`${dateOfBirth}T00:00:00Z`);
    if (Number.isNaN(parsed.getTime()) || parsed > new Date()) {
      errors.dateOfBirth = 'Date of birth must be a valid past date.';
    }
  }

  if (!timeOfBirth || !/^([01]\d|2[0-3]):([0-5]\d)$/.test(String(timeOfBirth).trim())) {
    errors.timeOfBirth = 'Valid time of birth in 24-hour HH:MM format is required.';
  }

  if (!birthplace || String(birthplace).trim().length < 2) {
    errors.birthplace = 'Birthplace is required.';
  }

  const tzNum = Number(timezone);
  if (timezone === '' || timezone === undefined || timezone === null || Number.isNaN(tzNum) || tzNum < -12 || tzNum > 14) {
    errors.timezone = 'Timezone offset must be between -12 and +14 hours.';
  }

  if (latitude !== undefined && latitude !== '' && latitude !== null) {
    const lat = Number(latitude);
    if (Number.isNaN(lat) || lat < -90 || lat > 90) {
      errors.latitude = 'Latitude must be between -90 and 90.';
    }
  }

  if (longitude !== undefined && longitude !== '' && longitude !== null) {
    const lon = Number(longitude);
    if (Number.isNaN(lon) || lon < -180 || lon > 180) {
      errors.longitude = 'Longitude must be between -180 and 180.';
    }
  }

  if (!productName || String(productName).trim().length < 2) {
    errors.productName = 'Product name is required (at least 2 characters).';
  }

  if (!brandName || String(brandName).trim().length < 2) {
    errors.brandName = 'Brand name is required (at least 2 characters).';
  }

  if (!businessCategory || String(businessCategory).trim().length < 2) {
    errors.businessCategory = 'Business category is required.';
  }

  if (!businessDescription || String(businessDescription).trim().length < 15) {
    errors.businessDescription = 'Please provide a business description of at least 15 characters.';
  }

  if (launchDate && String(launchDate).trim() !== '' && !/^\d{4}-\d{2}-\d{2}$/.test(String(launchDate).trim())) {
    errors.launchDate = 'Launch date must be in YYYY-MM-DD format.';
  }

  if (!mainQuestion || String(mainQuestion).trim().length < 10) {
    errors.mainQuestion = 'Please enter your main business question (at least 10 characters).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
