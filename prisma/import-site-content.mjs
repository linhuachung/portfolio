// Copies the first site content into the siteContent collection.
//   npm run content:import            adds sections that are missing, never overwrites
//   npm run content:import -- --force replaces every section with the seed data
import { PrismaClient } from '@prisma/client';
import * as seed from './seed-data/site-content.js';

const SECTIONS = ['profile', 'experiences', 'projects', 'skills', 'skillsAlsoUsed', 'education', 'about', 'services'];
const force = process.argv.includes( '--force' );
const prisma = new PrismaClient();
const report = line => process.stdout.write( `${line}\n` );

try {
  for ( const key of SECTIONS ) {
    const existing = await prisma.siteContent.findUnique( { where: { key }, select: { id: true } } );
    if ( existing && !force ) {
      report( `kept     ${key}` );
      continue;
    }
    await prisma.siteContent.upsert( { where: { key }, create: { key, data: seed[key] }, update: { data: seed[key] } } );
    report( `${existing ? 'replaced' : 'added   '} ${key}` );
  }
} finally {
  await prisma.$disconnect();
}
