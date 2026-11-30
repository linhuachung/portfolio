import { fetchSiteContent } from '@/features/content/server';
import { redirect } from 'next/navigation';

// Old /work links land on the matching project in the résumé; without content, on the résumé.
export default async function WorkRedirect( { searchParams } ) {
  const params = await searchParams;
  let projects = [];
  try {
    ( { projects = [] } = await fetchSiteContent() );
  } catch {
    projects = [];
  }
  const requestedProject = projects.find( project => project.slug === params?.project ) || projects[0];
  if ( !requestedProject ) {redirect( '/resume?section=experience' );}
  const target = new URLSearchParams( {
    section: 'experience',
    role: requestedProject.experienceSlug,
    panel: 'projects',
    project: requestedProject.slug
  } );

  redirect( `/resume?${target.toString()}` );
}
