/**
 * Comprehensive password validation utility with multiple criteria.
 * Integrates with React Hook Form for error handling.
 */

interface ValidatePasswordParams {
  password: string;
  confirmPassword: string;
  setError: (name: string, error: { type: string; message: string }) => void;
  clearErrors: (name: string) => void;
  tLocale: (key: string) => string;
}

/**
 * Validates password with multiple criteria:
 * - Minimum length (8 characters)
 * - Contains numbers
 * - Contains special characters
 * - Password confirmation match
 * 
 * Sets React Hook Form errors for each validation failure.
 * 
 * @returns true if validation failed, false if passed
 */
export const validatePasswords = ({
  password,
  confirmPassword,
  setError,
  clearErrors,
  tLocale,
}: ValidatePasswordParams): boolean => {
  let hasErrors = false;

  // Check if password is provided
  if (!password) {
    setError('password', {
      type: 'manual',
      message: tLocale('password_required_error'),
    });
    hasErrors = true;
  } else {
    clearErrors('password');
  }

  // Check minimum length
  if (password && password.length < 8) {
    setError('password', {
      type: 'manual',
      message: tLocale('password_length_error'),
    });
    hasErrors = true;
  } 
  // Check for numbers
  else if (password && !/[0-9]/.test(password)) {
    setError('password', {
      type: 'manual',
      message: tLocale('password_contain_number'),
    });
    hasErrors = true;
  } 
  // Check for special characters
  else if (password && !/[!"#$%'()*]/.test(password)) {
    setError('password', {
      type: 'manual',
      message: tLocale('password_contain_special_char'),
    });
    hasErrors = true;
  } else {
    clearErrors('password');
  }

  // Check password confirmation match
  if (password && confirmPassword && password !== confirmPassword) {
    setError('confirm_password', {
      type: 'manual',
      message: tLocale('passwords_do_not_match'),
    });
    hasErrors = true;
  } else {
    clearErrors('confirm_password');
  }

  return hasErrors;
};

/**
 * Validates password with extended criteria including uppercase and lowercase letters.
 * More comprehensive validation for signup flows.
 * 
 * @param password - Password to validate
 * @param tLocale - Translation function
 * @returns Error message string, or empty string if valid
 */
export const validatePasswordExtended = (
  password: string,
  tLocale: (key: string) => string,
): string => {
  if (!password) return '';

  if (password.length < 8) {
    return tLocale('password_length_error');
  }
  if (!/[A-Z]/.test(password)) {
    return tLocale('password_contain_uppercase_letter');
  }
  if (!/[a-z]/.test(password)) {
    return tLocale('password_contain_lowercase_letter');
  }
  if (!/[0-9]/.test(password)) {
    return tLocale('password_contain_number');
  }
  if (!/[#_=+?!@$%^&*-.]/.test(password)) {
    return tLocale('password_contain_special_char');
  }

  return '';
};

