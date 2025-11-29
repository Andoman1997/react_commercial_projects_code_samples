/**
 * Email lookup and scoring algorithm.
 * Calculates risk scores, social scores, and incident analysis from email data.
 * 
 * This utility processes external API responses to compute:
 * - Risk score with status categorization
 * - Social profile score based on registered accounts
 * - Percentage offsets for visualization
 * - Incident data processing
 */

interface AccountDetails {
  [key: string]: {
    registered: boolean;
    [key: string]: any;
  };
}

interface IncidentDetails {
  number_of_incidents: number;
  incidents?: Array<{
    name: string;
    date: string;
  }>;
}

interface LookupResponse {
  data: {
    score: number;
    account_details: AccountDetails;
    incident_details: IncidentDetails;
    domain_details?: {
      created?: string;
      updated?: string;
    };
  };
}

interface ProcessedLookupData {
  email: string;
  score: number;
  scoreStatus: 'safe' | 'suspicious';
  profiles: string[];
  socialScore: number;
  riskOffset: string;
  socialOffset: string;
  numberOfIncidents: number;
  incidents: Array<{ name: string; date: string }>;
  domainDetails?: {
    created?: string;
    updated?: string;
  };
}

/**
 * Processes email lookup response and calculates all scores and metrics.
 * 
 * @param email - Email address that was looked up
 * @param response - API response containing score and account data
 * @returns Processed data with all calculated metrics
 */
export const processEmailLookup = (
  email: string,
  response: LookupResponse,
): ProcessedLookupData => {
  const score = response.data.score ? response.data.score : 0;
  const scoreStatus = score <= 5 ? 'safe' : 'suspicious';

  // Process account details to calculate social score
  const accountDetails = response.data.account_details;
  const profiles: string[] = [];
  let countAccounts = Object.keys(accountDetails).length;

  // Filter and count registered accounts
  for (const [key, value] of Object.entries(accountDetails)) {
    if (Object.keys(value).length === 0) {
      countAccounts--;
    } else {
      if (value.registered === false) {
        countAccounts--;
      } else {
        profiles.push(key);
      }
    }
  }

  // Calculate social score (10 points per account, max 100)
  const socialScore = countAccounts * 10 > 100 ? 100 : countAccounts * 10;

  // Calculate percentage offsets for visualization
  // Uses 63 as a normalization factor for display purposes
  const riskOffset = ((Math.round((score * 63) / 100) / 63) * 100).toFixed(2);
  const socialOffset = ((Math.round((socialScore * 63) / 100) / 63) * 100).toFixed(2);

  // Process incident data
  const numberOfIncidents = response.data.incident_details.number_of_incidents;
  const incidents: Array<{ name: string; date: string }> = [];

  if (numberOfIncidents > 0 && response.data.incident_details.incidents) {
    response.data.incident_details.incidents.forEach((item) => {
      const incidentDate = item.date
        ? new Date(item.date).toISOString().split('T')[0]
        : 'Null';

      incidents.push({
        name: item.name,
        date: incidentDate,
      });
    });
  }

  // Process domain details if present
  let domainDetails;
  if (response.data.domain_details) {
    domainDetails = {
      created: response.data.domain_details.created
        ? new Date(response.data.domain_details.created).toISOString().split('T')[0]
        : null,
      updated: response.data.domain_details.updated
        ? new Date(response.data.domain_details.updated).toISOString().split('T')[0]
        : null,
    };
  }

  return {
    email,
    score,
    scoreStatus,
    profiles,
    socialScore,
    riskOffset,
    socialOffset,
    numberOfIncidents,
    incidents,
    domainDetails,
  };
};

