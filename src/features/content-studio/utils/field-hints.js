// Short guidance under the fields that are easy to get wrong.

const HINTS = {
  slug: 'Used in page links. Changing it breaks links people already have.',
  experienceSlug: 'The slug of the role this project belongs to.',
  project: 'The slug of the project shown as evidence.',
  start: 'Year and month, like 2025-03.',
  end: 'Year and month, like 2025-03. Leave empty while you still work there.',
  dates: 'As shown on the page, like Mar 2025–Present.',
  period: 'As shown on the page, like Mar 2024–Mar 2025.',
  logo: 'Image path, like /assets/resume/companyIcons/nab.jpg.',
  image: 'Image path under /public.',
  preview: 'Image path for the small preview.',
  credential: 'Link or path to the certificate (PDF).',
  number: 'Two digits, like 01.',
  confidentiality: 'public or internal.'
};

export const hintFor = key => HINTS[key];
