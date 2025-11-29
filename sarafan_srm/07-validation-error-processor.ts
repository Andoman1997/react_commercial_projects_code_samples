// validation error handling from backend
// backend returns errors in one format, form expects another
// need to map API fields to form fields and determine which tab has error

interface ValidationError {
  loc: (string | number)[];
  msg: string;
  type: string;
  input?: Record<string, any>;
}

interface EnhancedError {
  response?: {
    data?: {
      detail?: ValidationError[] | string;
    };
  };
  detail?: ValidationError[] | string;
}

// mapping backend fields to form fields
const apiToComponentFieldMap: Record<string, string> = {
  tax_id: 'taxId',
  legal_name: 'legalName',
  org_ogrn: 'ogrnOrg',
  ip_ogrn: 'ogrn',
  kpp: 'kpp',
  legal_address: 'address',
  'legal_info.first_name': 'partnerFirstName',
  'legal_info.middle_name': 'partnerMiddleName',
  'legal_info.last_name': 'partnerLastName',
  partner_name: 'partnerName',
  email: 'email',
  phone: 'phone',
  description: 'descriptionPartner',
  locations: 'selectedLocations',
  activity_type: 'activityType',

  bank_name: 'bankName',
  bic: 'bic',
  payment_account: 'paymentAccount',
  correspondent_account: 'correspondentAccount',

  organization_tax_id: 'organizationTaxId',
  organization_legal_name: 'organizationLegalName',
  organization_org_ogrn: 'organizationOgrn',
  organization_ip_ogrn: 'organizationOgrn',
  organization_kpp: 'organizationKpp',
  organization_legal_address: 'organizationLegalAddress',
  'organization_legal_info.first_name': 'organizationFirstName',
  'organization_legal_info.middle_name': 'organizationMiddleName',
  'organization_legal_info.last_name': 'organizationLastName',
  organization_name: 'organizationName',
  organization_email: 'organizationEmail',
  organization_phone: 'organizationPhone',
  organization_description: 'organizationDescription',
  organization_locations: 'selectedOrganizationLocationIds',
};

// mapping fields to tabs - to switch to tab with error
const fieldToTabMap: Record<string, string> = {
  partnerName: 'Basic Information',
  partnerFirstName: 'Basic Information',
  partnerMiddleName: 'Basic Information',
  partnerLastName: 'Basic Information',
  email: 'Basic Information',
  phone: 'Basic Information',
  descriptionPartner: 'Basic Information',
  selectedLocations: 'Basic Information',
  activityType: 'Basic Information',
  
  taxId: 'Details',
  legalName: 'Details',
  ogrnOrg: 'Details',
  ogrn: 'Details',
  kpp: 'Details',
  address: 'Details',
  
  bankName: 'Bank Details',
  bic: 'Bank Details',
  paymentAccount: 'Bank Details',
  correspondentAccount: 'Bank Details',
};

// process validation errors
// backend returns array of errors, each with path to field
const processValidationErrors = (
  error: EnhancedError,
  currentErrors: Record<string, string>,
  contextPrefix: 'organization_' | '' = ''
): Record<string, string> => {
  const newErrors = { ...currentErrors };
  const errorDetail = error?.response?.data?.detail || error?.detail;

  if (Array.isArray(errorDetail)) {
    errorDetail.forEach((err: ValidationError) => {
      // error path like ['body', 'tax_id'] -> make 'tax_id'
      const fieldKey = err.loc.slice(1).join('.');

      // find mapping considering prefix (organization_ or empty)
      let componentField =
        apiToComponentFieldMap[`${contextPrefix}${fieldKey}`];

      if (!componentField) {
        componentField = apiToComponentFieldMap[fieldKey] || fieldKey;
      }

      // for bank details distinguish partner and organization
      if (contextPrefix === 'organization_') {
        // for organization leave as is
        if (componentField === 'bankName') componentField = 'bankName';
        if (componentField === 'bic') componentField = 'bic';
        if (componentField === 'paymentAccount')
          componentField = 'paymentAccount';
        if (componentField === 'correspondentAccount')
          componentField = 'correspondentAccount';
      } else {
        // for partner add suffix
        if (componentField === 'bankName') componentField = 'bankNamePartner';
        if (componentField === 'bic') componentField = 'bicPartner';
        if (componentField === 'paymentAccount')
          componentField = 'paymentAccountPartner';
        if (componentField === 'correspondentAccount')
          componentField = 'correspondentAccountPartner';
      }

      // save error for field
      if (componentField) {
        // remove "Value error, " prefix from message if present
        newErrors[componentField] = err.msg.replace(/^Value error,\s*/i, '');
      }
    });
  } else if (typeof errorDetail === 'string') {
    console.error('General API error:', errorDetail);
  }
  return newErrors;
};

// determine which tab has first error and switch to it
const switchToTabWithError = (
  errors: Record<string, string>
): void => {
  const firstErrorField = Object.keys(errors)[0];
  if (firstErrorField && fieldToTabMap[firstErrorField]) {
    const targetTab = fieldToTabMap[firstErrorField];
    // tab switching logic should be here
    // setActiveTab(targetTab);
  }
};

export { processValidationErrors, switchToTabWithError };
