// Small catalogs the admin forms choose from. Every list allows a custom value unless it says
// otherwise; the stored value is always the plain `name` (or `value`) string shown here.
// No imports: node tests and the browser both load this file.

// Markets a project served. `code` is what the Home and Résumé stats print; their order here is
// the order the stats read them in. A custom market prints its own name.
export const MARKETS = [
  ['Australia', 'AU'],
  ['United States and Canada', 'US/CA'],
  ['Japan', 'JP'],
  ['Vietnam', 'VN'],
  ['United States', 'US'],
  ['Canada', 'CA'],
  ['United Kingdom', 'UK'],
  ['Europe', 'EU'],
  ['Germany', 'DE'],
  ['France', 'FR'],
  ['Netherlands', 'NL'],
  ['Singapore', 'SG'],
  ['South Korea', 'KR'],
  ['Thailand', 'TH'],
  ['Malaysia', 'MY'],
  ['Indonesia', 'ID'],
  ['Philippines', 'PH'],
  ['India', 'IN'],
  ['China', 'CN'],
  ['Hong Kong', 'HK'],
  ['Taiwan', 'TW'],
  ['New Zealand', 'NZ'],
  ['Southeast Asia', 'SEA'],
  ['Global', 'Global']
].map( ( [name, code] ) => ( { name, code } ) );

/** Short code for a market; a custom market reads as its own name. */
export const marketCode = name => MARKETS.find( market => market.name === name )?.code || name;

/** Codes of the given markets, in catalog order, custom ones last. */
export const marketCodes = names => {
  const known = MARKETS.filter( market => names.includes( market.name ) ).map( market => market.code );
  const custom = names.filter( name => name && !MARKETS.some( market => market.name === name ) );
  return [...known, ...custom];
};

// Industries for About › domains (broad), and product domains for a project (specific).
export const INDUSTRIES = [
  'Banking', 'Commerce', 'Internal Operations', 'Finance', 'Insurance', 'Healthcare', 'Logistics',
  'Telecom', 'Travel', 'Education', 'Government', 'Media', 'Gaming', 'Real estate', 'Manufacturing',
  'Energy', 'Agriculture', 'Security', 'Advertising', 'SaaS'
];

export const PRODUCT_DOMAINS = [
  'Digital banking', 'Banking operations', 'Payments', 'Lending', 'Wealth management', 'Insurance claims',
  'Grocery commerce', 'E-commerce storefront', 'Marketplace', 'Point of sale', 'Booking and reservations',
  'Drone operations', 'Waste operations', 'Fleet management', 'Warehouse management', 'Supply chain',
  'CRM', 'ERP', 'HR management', 'Learning platform', 'Telemedicine', 'Analytics dashboards',
  'Content management', 'Customer portal', 'Internal tools', 'Developer tools'
];

export const DEGREE_KINDS = [
  'Bachelor\'s degree', 'Master\'s degree', 'Doctorate', 'Associate degree', 'College diploma',
  'Professional training', 'Certificate', 'Bootcamp', 'Online course'
];

// The label of a credential link follows from the kind of study.
export const credentialLabelFor = kind => ( /degree|doctorate|diploma/i.test( kind || '' ) ? 'View diploma' : 'View certificate' );

export const COMMON_RESULTS = ['Excellent', 'Very good', 'Good', 'Distinction', 'Merit', 'Pass', 'Completed'];

// About › facts: only these labels have an icon on the page, so the label is a strict choice.
export const FACT_LABELS = ['Based in', 'Experience', 'Languages', 'Focus', 'This site'];

// Strict: the public page branches on these.
export const CONFIDENTIALITY = [
  { value: 'public', label: 'Public product', hint: 'The product is publicly available; images and a live link may show.' },
  { value: 'internal', label: 'Internal product', hint: 'Built for a client or internal team; the site shows it without a live link.' }
];

// What an image shows. The public caption is the kind alone; whether it is product evidence
// follows from the kind.
export const IMAGE_KINDS = [
  { value: 'Product interface', evidenceRole: 'product-proof' },
  { value: 'Internal interface', evidenceRole: 'product-proof' },
  { value: 'Context photograph', evidenceRole: 'context-only' },
  { value: 'Brand reference', evidenceRole: 'context-only' }
];

// Your own record of whether the images may be published. Shown only in the admin.
/** The stored `media.label`: the image kind (every image may be published). */
export const mediaLabel = kind => kind;

/** The kind part of a stored `media.label`: the only part the public site shows. */
export const imageKindOf = label => String( label || '' ).split( ' · ' )[0].trim();

export const evidenceRoleFor = kind => IMAGE_KINDS.find( item => item.value === kind )?.evidenceRole || 'product-proof';
