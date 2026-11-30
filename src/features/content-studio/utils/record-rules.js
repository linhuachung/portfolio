// What each admin form writes and checks, kept apart from the UI so it can be tested on its own.
// `prepare*` turns the form's draft into the stored record (deriving the fields the owner no
// longer types); `*Errors` returns { field: message } (empty when the draft can be saved).
// No JSX here; imports carry .js so node tests can load the file.

import { CONFIDENTIALITY, IMAGE_KINDS, credentialLabelFor, evidenceRoleFor, imageKindOf, mediaLabel } from '../../catalogs/places-and-kinds.js';
import { canonicalTechnology } from '../../catalogs/technologies.js';
import { isMonthValue, monthLabel, monthRange, parseMonthRange, parseYearRange, previousMonth, yearRangeText } from '../../content/utils/dates.js';

export const slugify = text => String( text || '' )
  .replace( /[đĐ]/g, 'd' ).normalize( 'NFKD' ).replace( /[\u0300-\u036f]/g, '' )
  .toLowerCase().replace( /&/g, ' and ' ).replace( /[^a-z0-9]+/g, '-' ).replace( /^-|-$/g, '' ) || 'item';

/** `base`, or `base-2`, `base-3`… when that slug is taken. */
export const uniqueSlug = ( text, taken ) => {
  const base = slugify( text );
  let slug = base;
  for ( let n = 2; taken.includes( slug ); n++ ) {slug = `${base}-${n}`;}
  return slug;
};

const clean = text => String( text ?? '' ).trim().replace( /\s+/g, ' ' );
const cleanList = list => ( Array.isArray( list ) ? list : [] ).map( clean ).filter( Boolean );

/** Technologies as stored: catalog names, no duplicates. `max` caps the list only when given. */
export const cleanTechnologies = ( list, max ) => {
  const names = [];
  ( Array.isArray( list ) ? list : [] ).forEach( item => {
    const name = canonicalTechnology( item );
    if ( name && !names.some( existing => existing.toLowerCase() === name.toLowerCase() ) ) {names.push( name );}
  } );
  return max ? names.slice( 0, max ) : names;
};

// Lists (contributions, stack, technologies) have no length limit: long lists scroll on the site.
export const LIMITS = { shortLabel: 12 };

/* ---------- Experiences ---------- */

/** Short label suggested from the company: its first word, cut to fit the timeline. */
export const suggestShortLabel = company => clean( company ).split( ' ' )[0]?.slice( 0, LIMITS.shortLabel ) || '';

/** True when saving `draft` ends `stored`, the only current role, leaving none marked current. */
export const endsLastCurrentRole = ( draft, others = [], stored = null ) => Boolean( stored && !stored.end && draft.end && !others.some( item => !item.end ) );

/** The stored role: derived dates, year and slug; the slug never changes once it exists. */
export function prepareExperience( draft, others = [] ) {
  const shortLabel = clean( draft.shortLabel ) || suggestShortLabel( draft.company );
  const end = isMonthValue( draft.end ) ? draft.end : null;
  // The "no role is current" confirmation belongs to the form, never to the record.
  const { _confirmNoCurrent, ...fields } = draft;
  return {
    ...fields,
    slug: draft.slug || uniqueSlug( shortLabel, others.map( item => item.slug ) ),
    shortLabel,
    company: clean( draft.company ),
    role: clean( draft.role ),
    start: draft.start,
    end,
    dates: monthRange( draft.start, end ),
    year: String( draft.start || '' ).slice( 0, 4 ),
    logo: draft.logo || '',
    summary: clean( draft.summary ),
    contributions: cleanList( draft.contributions ),
    stack: cleanTechnologies( draft.stack )
  };
}

export function experienceErrors( draft, others = [], { stored = null } = {} ) {
  const errors = {};
  if ( endsLastCurrentRole( draft, others, stored ) && !draft._confirmNoCurrent ) {errors.end = 'No role would be current. Tick the box to confirm, or switch “I still work here” back on.';}
  if ( !clean( draft.company ) ) {errors.company = 'Enter the company name.';}
  const shortLabel = clean( draft.shortLabel ) || suggestShortLabel( draft.company );
  if ( !shortLabel ) {errors.shortLabel = 'Enter a short name for the timeline.';}
  else if ( shortLabel.length > LIMITS.shortLabel ) {errors.shortLabel = `Keep it to ${LIMITS.shortLabel} characters so it fits the timeline.`;}
  if ( !clean( draft.role ) ) {errors.role = 'Enter your job title.';}
  if ( !isMonthValue( draft.start ) ) {errors.start = 'Pick the month you started.';}
  if ( draft.end && !isMonthValue( draft.end ) ) {errors.end = 'Pick the month you left, or switch on “I still work here”.';}
  if ( isMonthValue( draft.start ) && isMonthValue( draft.end ) && draft.end < draft.start ) {errors.end = 'The end month is before the start month.';}
  if ( !draft.logo ) {errors.logo = 'Upload the company logo; the timeline shows it.';}
  if ( !clean( draft.summary ) ) {errors.summary = 'Write one or two sentences about the role.';}
  if ( !cleanList( draft.contributions ).length ) {errors.contributions = 'Add at least one contribution.';}
  if ( !cleanTechnologies( draft.stack ).length ) {errors.stack = 'Pick the main technologies.';}
  // A role still running that started after this one cannot be ended automatically.
  if ( !draft.end && isMonthValue( draft.start ) ) {
    const later = others.find( item => !item.end && item.start > draft.start );
    if ( later ) {errors.end = `${later.shortLabel} started later and is still current. End this role, or end ${later.shortLabel} first.`;}
  }
  return errors;
}

/** Roles that saving `record` as current will end, with the month each one ends. */
export function rolesEndedBy( record, others = [] ) {
  if ( record.end || !isMonthValue( record.start ) ) {return [];}
  return others
    .filter( item => !item.end && item.start < record.start )
    .map( item => ( { slug: item.slug, shortLabel: item.shortLabel, end: previousMonth( record.start ), label: monthLabel( previousMonth( record.start ) ) } ) );
}

/**
 * The list to store after saving `record`: earlier roles still marked current end the month
 * before it starts (only one role is ever current), and roles stay in date order.
 */
export function finalizeExperiences( list, record ) {
  const ended = new Map( record ? rolesEndedBy( record, list.filter( item => item.slug !== record.slug ) ).map( item => [item.slug, item.end] ) : [] );
  return list
    .map( item => ( ended.has( item.slug ) ? prepareExperience( { ...item, end: ended.get( item.slug ) } ) : item ) )
    .sort( ( a, b ) => String( a.start ).localeCompare( String( b.start ) ) );
}

/** A new role's starting draft: begins this month and is current. */
export const blankExperience = ( now = new Date() ) => ( {
  slug: '',
  shortLabel: '',
  company: '',
  role: '',
  dates: '',
  year: '',
  start: `${now.getFullYear()}-${String( now.getMonth() + 1 ).padStart( 2, '0' )}`,
  end: null,
  logo: '',
  summary: '',
  contributions: [''],
  stack: []
} );

/* ---------- Projects ---------- */

// Form-only values (the period pickers, the image kind) live on the draft under these keys and
// never reach the stored record.
const PROJECT_FORM_KEYS = ['_start', '_end', '_ongoing', '_imageKind'];

/** The picker values for a project's period: what the form edits, read from the stored string. */
export function projectPeriod( draft ) {
  const parsed = parseMonthRange( draft.period );
  return {
    start: draft._start !== undefined ? draft._start : parsed?.start || null,
    end: draft._end !== undefined ? draft._end : parsed?.end || null,
    ongoing: draft._ongoing !== undefined ? draft._ongoing : Boolean( parsed && !parsed.end ),
    unreadable: Boolean( draft.period ) && !parsed
  };
}

export const projectImageKind = draft => ( draft._imageKind !== undefined ? draft._imageKind : imageKindOf( draft.media?.label ) );

const isHttps = text => /^https:\/\/[^\s<>"']+\.[^\s<>"']+$/.test( text );

/** The stored project: period string, employer from its role, image label and evidence derived. */
export function prepareProject( draft, others = [], experiences = [] ) {
  const experience = experiences.find( item => item.slug === draft.experienceSlug );
  const { start, end, ongoing } = projectPeriod( draft );
  // Images without a chosen kind are product screenshots, the form's default.
  const kind = projectImageKind( draft ) || ( draft.media?.images?.length ? 'Product interface' : '' );
  const record = { ...draft };
  PROJECT_FORM_KEYS.forEach( key => delete record[key] );
  const live = clean( draft.live );
  if ( live ) {record.live = live;}
  else {delete record.live;}
  // Every image may be published: the old publication field is dropped when a project is saved.
  const { permission: _permission, ...storedMedia } = draft.media || {};
  const media = { ...storedMedia, images: draft.media?.images || [] };
  if ( kind ) {
    media.label = mediaLabel( kind );
    media.evidenceRole = evidenceRoleFor( kind );
  }
  return {
    ...record,
    slug: draft.slug || uniqueSlug( draft.title, others.map( item => item.slug ) ),
    title: clean( draft.title ),
    employer: experience?.company || draft.employer,
    client: clean( draft.client ) || null,
    role: clean( draft.role ) || experience?.role || '',
    period: start && ( ongoing || end ) ? monthRange( start, ongoing ? null : end ) : draft.period,
    domain: clean( draft.domain ),
    market: clean( draft.market ),
    summary: clean( draft.summary ),
    contributions: cleanList( draft.contributions ),
    technologies: cleanTechnologies( draft.technologies ),
    media
  };
}

export function projectErrors( draft, experiences = [] ) {
  const errors = {};
  const experience = experiences.find( item => item.slug === draft.experienceSlug );
  if ( !experience ) {errors.experienceSlug = 'Choose the role this project belongs to.';}
  if ( !clean( draft.title ) ) {errors.title = 'Enter the project name.';}
  const { start, end, ongoing } = projectPeriod( draft );
  if ( !start ) {errors.period = 'Pick the month the project started.';}
  else if ( !ongoing && !end ) {errors.period = 'Pick the month it ended, or switch on “Still running”.';}
  else if ( end && end < start ) {errors.period = 'The end month is before the start month.';}
  else if ( experience ) {
    if ( start < experience.start ) {errors.period = `It starts before your role at ${experience.shortLabel} (${monthLabel( experience.start )}).`;}
    else if ( ongoing && experience.end ) {errors.period = `Your role at ${experience.shortLabel} has ended, so the project cannot still be running.`;}
    else if ( end && experience.end && end > experience.end ) {errors.period = `It ends after your role at ${experience.shortLabel} (${monthLabel( experience.end )}).`;}
  }
  if ( !clean( draft.domain ) ) {errors.domain = 'Choose or type the product domain.';}
  if ( !clean( draft.market ) ) {errors.market = 'Choose the market it served.';}
  if ( !CONFIDENTIALITY.some( item => item.value === draft.confidentiality ) ) {errors.confidentiality = 'Say whether the product is public or internal.';}
  if ( !clean( draft.summary ) ) {errors.summary = 'Write one sentence about the product.';}
  if ( !cleanList( draft.contributions ).length ) {errors.contributions = 'Add your part: at least one contribution.';}
  if ( !cleanTechnologies( draft.technologies ).length ) {errors.technologies = 'Pick the technologies you used.';}
  if ( clean( draft.live ) && !isHttps( clean( draft.live ) ) ) {errors.live = 'Use a full https:// address.';}
  const images = draft.media?.images || [];
  if ( images.some( image => !clean( image.alt ) ) ) {errors.images = 'Describe every image.';}
  if ( projectImageKind( draft ) && !IMAGE_KINDS.some( item => item.value === projectImageKind( draft ) ) ) {errors.imageKind = 'Choose what the images show.';}
  return errors;
}

/** Projects keep their order; each one's number is its position ("01", "02"…). */
export const finalizeProjects = list => list.map( ( item, index ) => ( { ...item, number: String( index + 1 ).padStart( 2, '0' ) } ) );

export const blankProject = () => ( {
  slug: '',
  experienceSlug: '',
  number: '',
  title: '',
  employer: '',
  client: null,
  role: '',
  period: '',
  domain: '',
  market: '',
  summary: '',
  confidentiality: '',
  contributions: [''],
  technologies: [],
  media: { images: [], source: '', evidenceRole: 'product-proof', label: '' }
} );

/** Why a record cannot be deleted yet, or '' when nothing points at it. */
export const projectDeleteBlocker = ( project, services = [] ) => {
  const used = services.filter( item => item.project === project.slug ).map( item => item.title );
  return used.length ? `Expertise › ${used.join( ', ' )} shows this project as evidence. Choose another project there first.` : '';
};

export const experienceDeleteBlocker = ( experience, projects = [] ) => {
  const used = projects.filter( item => item.experienceSlug === experience.slug ).map( item => item.title );
  return used.length ? `${used.join( ', ' )} ${used.length === 1 ? 'belongs' : 'belong'} to this role. Move or delete ${used.length === 1 ? 'it' : 'them'} first.` : '';
};

/* ---------- Education ---------- */

const EDUCATION_FORM_KEYS = ['_startYear', '_endYear', '_studying'];

/** The picker values for a study period, read from the stored "YYYY–YYYY" string. */
export function educationYears( draft ) {
  const parsed = parseYearRange( draft.dates );
  return {
    start: draft._startYear !== undefined ? draft._startYear : parsed?.start ?? null,
    end: draft._endYear !== undefined ? draft._endYear : parsed?.end ?? null,
    studying: draft._studying !== undefined ? draft._studying : Boolean( parsed && parsed.end === null ),
    unreadable: Boolean( draft.dates ) && !parsed
  };
}

/** A program as stored: optional details only when filled, the link label from the kind of study. */
export function prepareProgram( program, kind ) {
  const { _shape, _issuedMonth, ...rest } = program;
  const record = { ...rest, name: clean( program.name ), credentialLabel: credentialLabelFor( kind ) };
  ['credential', 'preview', 'duration', 'result'].forEach( key => {
    const text = clean( program[key] );
    if ( text ) {record[key] = text;}
    else {delete record[key];}
  } );
  const issued = _issuedMonth !== undefined ? ( _issuedMonth ? monthLabel( _issuedMonth ) : '' ) : clean( program.issued );
  if ( issued ) {record.issued = issued;}
  else {delete record.issued;}
  // The thumbnail frame follows the image: wide images get the landscape frame.
  if ( !record.preview ) {delete record.previewShape;}
  else if ( _shape === 'landscape' ) {record.previewShape = 'landscape';}
  else if ( _shape === 'portrait' ) {delete record.previewShape;}
  return record;
}

export function prepareEducation( draft, others = [] ) {
  const { start, end, studying } = educationYears( draft );
  const record = { ...draft };
  EDUCATION_FORM_KEYS.forEach( key => delete record[key] );
  return {
    ...record,
    slug: draft.slug || uniqueSlug( draft.school, others.map( item => item.slug ) ),
    school: clean( draft.school ),
    kind: clean( draft.kind ),
    dates: start ? yearRangeText( start, studying ? null : end ) : draft.dates,
    logo: draft.logo || '',
    programs: ( draft.programs || [] ).map( program => prepareProgram( program, clean( draft.kind ) ) )
  };
}

export function educationErrors( draft ) {
  const errors = {};
  if ( !clean( draft.school ) ) {errors.school = 'Enter the school or provider.';}
  if ( !clean( draft.kind ) ) {errors.kind = 'Choose the kind of study.';}
  if ( !draft.logo ) {errors.logo = 'Upload the school logo; the education page shows it.';}
  const { start, end, studying } = educationYears( draft );
  if ( !start ) {errors.dates = 'Pick the year you started.';}
  else if ( !studying && !end ) {errors.dates = 'Pick the year you finished, or switch on “Still studying”.';}
  else if ( !studying && end && end < start ) {errors.dates = 'The end year is before the start year.';}
  else if ( start > new Date().getFullYear() ) {errors.dates = 'The start year is in the future.';}
  else if ( !studying && end && end > new Date().getFullYear() + 6 ) {errors.dates = 'The end year is too far ahead; use the year you expect to finish.';}
  const programs = draft.programs || [];
  if ( !programs.length ) {errors.programs = 'Add the program or course you took.';}
  programs.forEach( ( program, index ) => {
    if ( !clean( program.name ) ) {errors[`program-${index}`] = 'Enter the program name.';}
    else if ( programs.findIndex( other => clean( other.name ).toLowerCase() === clean( program.name ).toLowerCase() ) !== index ) {errors[`program-${index}`] = 'Another program here has this name.';}
  } );
  return errors;
}

/** Schools stay newest last, as the education strip reads them. */
export const finalizeEducation = list => [...list].sort( ( a, b ) => ( parseYearRange( a.dates )?.start || 0 ) - ( parseYearRange( b.dates )?.start || 0 ) );

export const blankProgram = () => ( { name: '', credential: '', credentialLabel: '', preview: '' } );

export const blankEducation = () => ( {
  slug: '',
  school: '',
  kind: '',
  programs: [blankProgram()],
  dates: '',
  logo: ''
} );


/* ---------- Work page helpers ---------- */

const companyKey = text => clean( text ).toLowerCase().replace( /[^a-z0-9]+/g, '' );

/** A logo already used for the same company (exact name, ignoring case and punctuation). */
export const logoForCompany = ( company, experiences = [] ) => {
  const key = companyKey( company );
  return key ? experiences.find( item => item.logo && companyKey( item.company ) === key )?.logo || '' : '';
};

/** A new project's starting values inside a role: its title and dates come from the role. */
export const projectPresetFor = experience => ( experience ? {
  experienceSlug: experience.slug,
  role: experience.role,
  _start: experience.start,
  _end: experience.end || null,
  _ongoing: !experience.end
} : {} );

/** True when the project runs exactly as long as its role. */
export const periodMatchesRole = ( draft, experience ) => {
  if ( !experience ) {return false;}
  const { start, end, ongoing } = projectPeriod( draft );
  return start === experience.start && ( ongoing ? !experience.end : end === experience.end );
};

/** The draft of a project's copy: same content, new name and slug; it keeps its own place at the end. */
export const duplicateProject = project => {
  const copy = { ...project, slug: '', number: '', title: `${project.title} (copy)` };
  return copy;
};
