// Validation Utilities
// Form validation helpers

/**
 * Validation result object
 * @typedef {Object} ValidationResult
 * @property {boolean} isValid
 * @property {string} message
 */

/**
 * Create a validation result
 * @param {boolean} isValid
 * @param {string} message
 * @returns {ValidationResult}
 */
function result(isValid, message = '') {
  return { isValid, message };
}

/**
 * Required field validation
 * @param {*} value - Value to validate
 * @param {string} fieldName - Field name for error message
 * @returns {ValidationResult}
 */
export function required(value, fieldName = 'This field') {
  if (value === null || value === undefined || value === '') {
    return result(false, `${fieldName} is required`);
  }
  if (typeof value === 'string' && value.trim() === '') {
    return result(false, `${fieldName} is required`);
  }
  if (Array.isArray(value) && value.length === 0) {
    return result(false, `${fieldName} must have at least one item`);
  }
  return result(true);
}

/**
 * Email validation
 * @param {string} value - Email to validate
 * @returns {ValidationResult}
 */
export function email(value) {
  if (!value) return result(true);
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(value)) {
    return result(false, 'Please enter a valid email address');
  }
  return result(true);
}

/**
 * Minimum length validation
 * @param {number} min - Minimum length
 * @param {string} fieldName - Field name
 * @returns {Function} Validator function
 */
export function minLength(min, fieldName = 'This field') {
  return (value) => {
    if (!value) return result(true);
    if (value.length < min) {
      return result(false, `${fieldName} must be at least ${min} characters`);
    }
    return result(true);
  };
}

/**
 * Maximum length validation
 * @param {number} max - Maximum length
 * @param {string} fieldName - Field name
 * @returns {Function} Validator function
 */
export function maxLength(max, fieldName = 'This field') {
  return (value) => {
    if (!value) return result(true);
    if (value.length > max) {
      return result(false, `${fieldName} must not exceed ${max} characters`);
    }
    return result(true);
  };
}

/**
 * Pattern validation
 * @param {RegExp} pattern - Regex pattern
 * @param {string} message - Error message
 * @returns {Function} Validator function
 */
export function pattern(pattern, message = 'Invalid format') {
  return (value) => {
    if (!value) return result(true);
    if (!pattern.test(value)) {
      return result(false, message);
    }
    return result(true);
  };
}

/**
 * Numeric validation
 * @param {string} fieldName - Field name
 * @returns {ValidationResult}
 */
export function numeric(value, fieldName = 'This field') {
  if (!value && value !== 0) return result(true);
  if (isNaN(Number(value))) {
    return result(false, `${fieldName} must be a number`);
  }
  return result(true);
}

/**
 * Integer validation
 * @param {string} fieldName - Field name
 * @returns {ValidationResult}
 */
export function integer(value, fieldName = 'This field') {
  if (!value && value !== 0) return result(true);
  if (!Number.isInteger(Number(value))) {
    return result(false, `${fieldName} must be an integer`);
  }
  return result(true);
}

/**
 * Minimum value validation
 * @param {number} min - Minimum value
 * @param {string} fieldName - Field name
 * @returns {Function} Validator function
 */
export function min(min, fieldName = 'This field') {
  return (value) => {
    if (value === null || value === undefined || value === '') return result(true);
    if (Number(value) < min) {
      return result(false, `${fieldName} must be at least ${min}`);
    }
    return result(true);
  };
}

/**
 * Maximum value validation
 * @param {number} max - Maximum value
 * @param {string} fieldName - Field name
 * @returns {Function} Validator function
 */
export function max(max, fieldName = 'This field') {
  return (value) => {
    if (value === null || value === undefined || value === '') return result(true);
    if (Number(value) > max) {
      return result(false, `${fieldName} must not exceed ${max}`);
    }
    return result(true);
  };
}

/**
 * URL validation
 * @param {string} value - URL to validate
 * @returns {ValidationResult}
 */
export function url(value) {
  if (!value) return result(true);
  try {
    new URL(value);
    return result(true);
  } catch {
    return result(false, 'Please enter a valid URL');
  }
}

/**
 * Password strength validation
 * @param {string} value - Password to validate
 * @returns {ValidationResult}
 */
export function password(value) {
  if (!value) return result(true);

  const checks = [
    { test: value.length >= 8, message: 'at least 8 characters' },
    { test: /[A-Z]/.test(value), message: 'one uppercase letter' },
    { test: /[a-z]/.test(value), message: 'one lowercase letter' },
    { test: /[0-9]/.test(value), message: 'one number' },
    { test: /[^A-Za-z0-9]/.test(value), message: 'one special character' },
  ];

  const failed = checks.filter(c => !c.test);
  if (failed.length > 0) {
    return result(false, `Password must contain ${failed.map(c => c.message).join(', ')}`);
  }
  return result(true);
}

/**
 * Confirm password validation
 * @param {string} password - Original password
 * @returns {Function} Validator function
 */
export function confirmPassword(password) {
  return (value) => {
    if (!value) return result(true);
    if (value !== password) {
      return result(false, 'Passwords do not match');
    }
    return result(true);
  };
}

/**
 * File size validation
 * @param {number} maxSizeBytes - Maximum file size in bytes
 * @returns {Function} Validator function
 */
export function fileSize(maxSizeBytes) {
  return (file) => {
    if (!file) return result(true);
    if (file.size > maxSizeBytes) {
      return result(false, `File size must not exceed ${formatFileSize(maxSizeBytes)}`);
    }
    return result(true);
  };
}

/**
 * File type validation
 * @param {string[]} allowedTypes - Allowed MIME types
 * @returns {Function} Validator function
 */
export function fileType(allowedTypes) {
  return (file) => {
    if (!file) return result(true);
    if (!allowedTypes.includes(file.type)) {
      return result(false, `File type not allowed. Allowed types: ${allowedTypes.join(', ')}`);
    }
    return result(true);
  };
}

/**
 * Format file size helper
 * @param {number} bytes - Bytes
 * @returns {string} Formatted size
 */
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Run multiple validators
 * @param {*} value - Value to validate
 * @param {Function[]} validators - Validator functions
 * @returns {ValidationResult}
 */
export function compose(value, ...validators) {
  for (const validator of validators) {
    const res = validator(value);
    if (!res.isValid) return res;
  }
  return result(true);
}

/**
 * Validate entire form
 * @param {Object} values - Form values
 * @param {Object} rules - Validation rules { fieldName: [validators] }
 * @returns {Object} { isValid, errors: { fieldName: message } }
 */
export function validateForm(values, rules) {
  const errors = {};
  let isValid = true;

  for (const [field, validators] of Object.entries(rules)) {
    const value = values[field];
    for (const validator of validators) {
      const res = validator(value);
      if (!res.isValid) {
        errors[field] = res.message;
        isValid = false;
        break;
      }
    }
  }

  return { isValid, errors };
}

export default {
  required,
  email,
  minLength,
  maxLength,
  pattern,
  numeric,
  integer,
  min,
  max,
  url,
  password,
  confirmPassword,
  fileSize,
  fileType,
  compose,
  validateForm,
};