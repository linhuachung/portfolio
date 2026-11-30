const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://www.chunglh.com';

export default function sitemap() {
  return ['', '/resume', '/services', '/contact'].map( path => ( { url: `${BASE_URL}${path}`, changeFrequency: 'monthly', priority: path ? 0.8 : 1 } ) );
}
