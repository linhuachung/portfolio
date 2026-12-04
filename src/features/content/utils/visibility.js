// What the public site may show. A role or project with `hidden: true` stays in the admin only,
// and a hidden role takes all of its projects with it. Records without the field are shown.
// Pure; .js imports for tests.

/** `content` with hidden roles, their projects and hidden projects left out. */
export function withoutHidden( content ) {
  if ( !content ) {return content;}
  const experiences = ( content.experiences || [] ).filter( role => !role?.hidden );
  const shownRoles = new Set( experiences.map( role => role.slug ) );
  const projects = ( content.projects || [] ).filter( project => !project?.hidden && shownRoles.has( project.experienceSlug ) );
  return { ...content, experiences, projects };
}
