// The technologies the admin pickers offer. `name` is the value stored in content and shown on
// the public site; `aliases` and `previousNames` only help search and old spellings resolve to
// it. `icon` is the key of an icon in SkillIcon (null when there is none). A value that is not in
// this list is still allowed: it is stored as typed and simply has no icon.
// No imports: node tests and the browser both load this file.

export const TECHNOLOGY_CATEGORIES = [
  ['language', 'Languages'],
  ['framework', 'Frontend frameworks'],
  ['styling', 'Styling and UI kits'],
  ['state-data', 'State, data and forms'],
  ['testing', 'Testing'],
  ['build-tooling', 'Build and tooling'],
  ['backend', 'Backend'],
  ['api', 'APIs and messaging'],
  ['database', 'Databases and ORMs'],
  ['cloud-devops', 'Cloud and DevOps'],
  ['mobile', 'Mobile'],
  ['cms-commerce', 'CMS and commerce'],
  ['design-collab', 'Design and collaboration'],
  ['ai-ml', 'AI'],
  ['practice', 'Practices']
];

// [name, icon key or null, aliases]
const ENTRIES = {
  language: [
    ['JavaScript', 'JavaScript', ['JS', 'ECMAScript', 'ES6']],
    ['TypeScript', 'TypeScript', ['TS']],
    ['HTML', 'HTML', ['HTML5']],
    ['CSS', 'CSS', ['CSS3']],
    ['Python', null, ['py']],
    ['Java', null, []],
    ['Kotlin', null, []],
    ['Swift', null, []],
    ['Go', null, ['Golang']],
    ['Rust', null, []],
    ['C#', null, ['CSharp', 'C Sharp']],
    ['PHP', null, []],
    ['Ruby', null, []],
    ['Dart', null, []],
    ['SQL', null, []],
    ['C++', null, ['CPP']],
    ['Bash', null, ['Shell', 'Shell scripting']]
  ],
  framework: [
    ['React', 'React', ['React.js', 'ReactJS']],
    ['Next.js', 'Next.js', ['Next']],
    ['Vue.js', null, ['Vue', 'Vue 3']],
    ['Nuxt', null, ['Nuxt.js', 'NuxtJS']],
    ['Angular', 'AngularJS', ['Angular 2+']],
    ['AngularJS', 'AngularJS', ['Angular 1', 'Angular.js']],
    ['Svelte', null, []],
    ['SvelteKit', null, []],
    ['SolidJS', null, ['Solid']],
    ['Remix', null, []],
    ['Astro', null, []],
    ['Gatsby', null, []],
    ['jQuery', null, []],
    ['Preact', null, []],
    ['Lit', null, ['Web Components']],
    ['WebSquare5', null, ['WebSquare', 'Inswave WebSquare']]
  ],
  styling: [
    ['Sass', null, ['SCSS']],
    ['Less', null, []],
    ['Tailwind CSS', 'Tailwind CSS', ['Tailwind']],
    ['PostCSS', null, []],
    ['CSS Modules', null, []],
    ['styled-components', null, ['Styled Components']],
    ['Emotion', null, []],
    ['MUI', null, ['Material UI', 'Material-UI']],
    ['Ant Design', 'Ant Design', ['antd', 'AntD']],
    ['Bootstrap', null, []],
    ['Chakra UI', null, []],
    ['shadcn/ui', null, ['shadcn']],
    ['Radix UI', null, ['Radix']],
    ['Mantine', null, []],
    ['Headless UI', null, []]
  ],
  'state-data': [
    ['Redux', 'Redux', []],
    ['Redux Toolkit', null, ['RTK']],
    ['Redux Saga', null, ['redux-saga']],
    ['Redux Thunk', null, ['redux-thunk']],
    ['MobX', null, []],
    ['Zustand', null, []],
    ['Jotai', null, []],
    ['Recoil', null, []],
    ['XState', null, []],
    ['NgRx', null, []],
    ['TanStack Query', null, ['React Query']],
    ['SWR', null, []],
    ['Apollo Client', null, ['Apollo']],
    ['RxJS', null, []],
    ['React Hook Form', null, ['RHF']],
    ['Formik', null, []],
    ['Yup', null, []],
    ['Zod', null, []],
    ['Axios', null, []]
  ],
  testing: [
    ['Jest', 'Jest', []],
    ['Vitest', null, []],
    ['Testing Library', null, ['React Testing Library', 'RTL']],
    ['Cypress', null, []],
    ['Playwright', null, []],
    ['Puppeteer', null, []],
    ['Selenium', null, []],
    ['Mocha', null, []],
    ['Jasmine', null, []],
    ['Karma', null, []],
    ['MSW', null, ['Mock Service Worker']],
    ['node:test', null, ['Node test runner']]
  ],
  'build-tooling': [
    ['Webpack', null, []],
    ['Vite', null, []],
    ['Babel', null, []],
    ['esbuild', null, []],
    ['Rollup', null, []],
    ['Turbopack', null, []],
    ['SWC', null, []],
    ['npm', null, []],
    ['Yarn', null, []],
    ['pnpm', null, []],
    ['ESLint', null, []],
    ['Prettier', null, []],
    ['Git', null, []],
    ['GitHub', null, []],
    ['GitLab', null, []],
    ['Bitbucket', null, []],
    ['Nx', null, []],
    ['Turborepo', null, []],
    ['Storybook', null, []]
  ],
  backend: [
    ['Node.js', 'Node.js', ['Node', 'NodeJS']],
    ['Express', 'Express', ['Express.js', 'ExpressJS']],
    ['NestJS', null, ['Nest']],
    ['Fastify', null, []],
    ['Koa', null, []],
    ['Deno', null, []],
    ['Bun', null, []],
    ['Django', null, []],
    ['Flask', null, []],
    ['FastAPI', null, []],
    ['Spring Boot', null, ['Spring', 'Java Spring Boot']],
    ['ASP.NET Core', null, ['ASP.NET', '.NET', 'DotNet']],
    ['Laravel', null, []],
    ['Ruby on Rails', null, ['Rails']],
    ['Gin', null, ['Go Gin']]
  ],
  api: [
    ['REST APIs', 'REST APIs', ['REST', 'RESTful', 'REST API']],
    ['GraphQL', null, []],
    ['tRPC', null, []],
    ['WebSockets', null, ['WebSocket']],
    ['Socket.IO', null, []],
    ['gRPC', null, []],
    ['OpenAPI', null, ['Swagger']],
    ['OAuth 2.0', null, ['OAuth']],
    ['JWT', null, ['JSON Web Token']],
    ['Postman', null, []],
    ['Kafka', null, ['Apache Kafka']],
    ['RabbitMQ', null, []]
  ],
  database: [
    ['PostgreSQL', null, ['Postgres']],
    ['MySQL', null, []],
    ['MariaDB', null, []],
    ['SQL Server', null, ['MSSQL', 'Microsoft SQL Server']],
    ['Oracle Database', null, ['Oracle']],
    ['MongoDB', null, ['Mongo']],
    ['Redis', null, []],
    ['SQLite', null, []],
    ['Elasticsearch', null, []],
    ['DynamoDB', null, []],
    ['Firebase', null, ['Firestore']],
    ['Supabase', null, []],
    ['Prisma', null, []],
    ['Mongoose', null, []],
    ['TypeORM', null, []],
    ['Sequelize', null, []],
    ['Drizzle', null, ['Drizzle ORM']]
  ],
  'cloud-devops': [
    ['AWS', null, ['Amazon Web Services']],
    ['Amazon S3', null, ['S3']],
    ['AWS Lambda', null, ['Lambda']],
    ['Google Cloud', null, ['GCP']],
    ['Azure', null, ['Microsoft Azure']],
    ['Vercel', null, []],
    ['Netlify', null, []],
    ['Cloudflare', null, []],
    ['Docker', null, []],
    ['Kubernetes', null, ['K8s']],
    ['GitHub Actions', null, []],
    ['GitLab CI', null, ['GitLab CI/CD']],
    ['Jenkins', null, []],
    ['Terraform', null, []],
    ['Nginx', null, []],
    ['Linux', null, []],
    ['Sentry', null, []],
    ['Datadog', null, []]
  ],
  mobile: [
    ['React Native', null, ['RN']],
    ['Expo', null, []],
    ['Flutter', null, []],
    ['Ionic', null, []],
    ['Capacitor', null, []],
    ['SwiftUI', null, []],
    ['Jetpack Compose', null, []]
  ],
  'cms-commerce': [
    ['Drupal', 'Drupal', []],
    ['WordPress', null, ['WP']],
    ['Contentful', null, []],
    ['Strapi', null, []],
    ['Sanity', null, []],
    ['Shopify', null, []],
    ['Magento', null, ['Adobe Commerce']],
    ['Stripe', null, []]
  ],
  'design-collab': [
    ['Figma', null, []],
    ['Adobe XD', null, ['XD']],
    ['Sketch', null, []],
    ['Jira', null, ['Jira Tool']],
    ['Confluence', null, []],
    ['Notion', null, []],
    ['Miro', null, []],
    ['Slack', null, []]
  ],
  'ai-ml': [
    ['OpenAI API', null, ['OpenAI', 'ChatGPT API']],
    ['Claude API', null, ['Anthropic API']],
    ['LangChain', null, []],
    ['Hugging Face', null, []],
    ['TensorFlow', null, []],
    ['PyTorch', null, []]
  ],
  practice: [
    ['Responsive UI', 'Responsive UI', ['Responsive design', 'Mobile-first']],
    ['Accessibility', 'Accessibility', ['a11y', 'WCAG']],
    ['Web performance', null, ['Performance optimisation', 'Performance optimization', 'Core Web Vitals']],
    ['SEO', null, ['Search engine optimisation']],
    ['Internationalisation', null, ['i18n', 'Internationalization', 'Localization']],
    ['Design systems', null, ['Design system', 'Component library']],
    ['Micro-frontends', null, ['Micro frontends', 'Module Federation']],
    ['Server-side rendering', null, ['SSR']],
    ['Progressive web apps', null, ['PWA']],
    ['Web security', null, ['OWASP']],
    ['CI/CD', null, ['Continuous integration']],
    ['Agile and Scrum', null, ['Agile', 'Scrum']],
    ['Code review', null, []],
    ['Technical writing', null, ['Documentation']]
  ]
};

const slug = name => name.toLowerCase().replace( /\+/g, 'plus' ).replace( /#/g, 'sharp' ).replace( /[^a-z0-9]+/g, '-' ).replace( /^-|-$/g, '' );

/** Every entry: `{ id, name, category, icon, aliases, previousNames }`. */
export const TECHNOLOGIES = Object.entries( ENTRIES ).flatMap( ( [category, entries] ) => entries.map( ( [name, icon, aliases] ) => ( {
  id: slug( name ),
  name,
  category,
  icon,
  aliases,
  previousNames: []
} ) ) );

/** Lower case without spaces, dots, hyphens or slashes: "React.js", "ReactJS" and "react js" match. */
export const normalizeTechnology = text => String( text || '' ).toLowerCase().replace( /[\s._/-]+/g, '' );

const lookup = new Map();
TECHNOLOGIES.forEach( entry => [entry.name, ...entry.aliases, ...entry.previousNames].forEach( term => {
  const key = normalizeTechnology( term );
  if ( key && !lookup.has( key ) ) {lookup.set( key, entry );}
} ) );

/** The catalog entry for a name, alias or old spelling; undefined for a custom technology. */
export const findTechnology = text => lookup.get( normalizeTechnology( text ) );

/** The stored form of a technology: the catalog name, or the trimmed text for a custom one. */
export const canonicalTechnology = text => findTechnology( text )?.name || String( text || '' ).trim().replace( /\s+/g, ' ' );

/** True when two spellings name the same technology ("ReactJS" and "React"). */
export const sameTechnology = ( a, b ) => canonicalTechnology( a ).toLowerCase() === canonicalTechnology( b ).toLowerCase();
