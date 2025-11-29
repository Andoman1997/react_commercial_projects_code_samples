/**
 * Risk assessment and scoring utilities.
 * Calculates risk levels based on various data points and thresholds.
 */

/**
 * Determines social profile level based on account registration data.
 * Analyzes registered accounts across multiple platforms to assess social presence.
 * 
 * @param data - Array containing user data with account details
 * @returns 'high' | 'medium' | 'low' | 'no_data'
 */
export const getSocialLevel = (data: any) => {
  if (data && data.length > 0) {
    if (data[0].accounts) {
      if (data[0].accounts.external_response) {
        const externalResponse = data[0].accounts.external_response;
        const profiles = Object.values(
          externalResponse.data.account_details,
        ).filter((item: any) => item.registered);

        // High: 6+ registered accounts
        if (profiles.length >= 6) {
          return 'high';
        } else {
          // Low: 1 or fewer registered accounts
          if (profiles.length <= 1) {
            return 'low';
          } else {
            // Medium: 2-5 registered accounts
            return 'medium';
          }
        }
      } else {
        return 'no_data';
      }
    } else {
      return 'no_data';
    }
  } else {
    return 'no_data';
  }
};

/**
 * Determines risk level based on risk score thresholds.
 * Uses tiered thresholds to categorize risk levels.
 * 
 * @param data - Array containing user data with risk score
 * @returns 'high' | 'medium' | 'low' | 'no_data'
 */
export const getUserRiskLevel = (data: any) => {
  if (data && data.length > 0) {
    if (data[0].accounts) {
      if (data[0].accounts.external_response) {
        const externalResponse = data[0].accounts.external_response;

        const riskScore = externalResponse.data.score;

        // High risk: score >= 20
        if (riskScore >= 20) {
          return 'high';
        } else {
          // Low risk: score <= 10
          if (riskScore <= 10) {
            return 'low';
          } else {
            // Medium risk: score between 10 and 20
            return 'medium';
          }
        }
      } else {
        return 'no_data';
      }
    } else {
      return 'no_data';
    }
  } else {
    return 'no_data';
  }
};

