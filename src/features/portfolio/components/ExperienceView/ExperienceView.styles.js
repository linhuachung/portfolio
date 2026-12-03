'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { alpha, styled } from '@mui/material/styles';
import { AnimatedPanel } from '../../styles/PublicLayout.styles';
import { EASE_OUT, enterChildren, enterItems, panelIn, popIn, riseIn } from '../../styles/motion';

const NARROW = '@media (max-width: 680px)';
const LANDSCAPE = '@media (max-height: 430px) and (orientation: landscape)';
// Facts collapse to one line wherever the role header shares a single column.
const COMPACT = '@media (max-width: 680px), (max-height: 430px) and (orientation: landscape)';
// Upright tablets: one column, facts in a row of four.
const TABLET = '@media (min-width: 681px) and (max-width: 1099px) and (min-height: 900px)';
// Short phones spend their height on contributions rather than the one-line role summary.
const NARROW_SHORT = '@media (max-width: 680px) and (max-height: 739px)';
const SHORTER = '@media (max-height: 600px), (max-height: 430px) and (orientation: landscape)';
// Wide and tall enough for an image row under the two columns.
const MEDIA_BESIDE = '@media (min-width: 1100px) and (min-height: 700px)';
const ROOMY = '@media (min-width: 1100px) and (min-height: 820px)';
const META_TEXT = { fontSize: '.8125rem', '@media (max-width: 389px), (max-height: 430px) and (orientation: landscape)': { fontSize: '.6875rem' } };

export const ExperienceViewRoot = styled( Box )( {
  height: '100%',
  display: 'grid',
  gridTemplateRows: 'auto minmax(0, 1fr)',
  gap: 'clamp(.8rem, 2.4vh, 1.6rem)',
  [NARROW]: { gap: '.6rem' },
  // iPhone SE class: the timeline's two-line year labels take the height back from here.
  '@media (max-width: 680px) and (max-height: 600px)': { gap: '.35rem' },
  [LANDSCAPE]: {
    gridTemplate: '1fr / minmax(230px, .7fr) minmax(0, 1fr)',
    alignItems: 'start',
    gap: '1rem'
  }
} );

export const RoleDetail = styled( AnimatedPanel )( ( { theme } ) => ( {
  ...enterChildren( { count: 4, step: 80, base: 40, duration: 460 } ),
  // The tab panel keeps its own quick fade (it replays on every tab). Two classes beat both the
  // rule above and the panel's own, whichever stylesheet order a theme switch leaves them in:
  // equal rules would trade places and restart the animation.
  '& > [data-panel]': { animation: `${panelIn} 190ms ease-out backwards` },
  minHeight: 0,
  display: 'grid',
  gridTemplate: 'auto minmax(0, 1fr) / minmax(220px, .8fr) minmax(0, 1.2fr)',
  columnGap: 'clamp(1.2rem, 4vw, 4rem)',
  alignContent: 'start',
  borderTop: `1px solid ${theme.palette.divider}`,
  padding: 'clamp(1rem, 2.5vh, 1.6rem) 0 0',
  // The left column holds the role and, under it, the project's images; the right column the tabs.
  '& > [data-side]': { gridRow: '1 / 3', minHeight: 0, display: 'flex', flexDirection: 'column' },
  '& > [data-side] > header': { display: 'grid', alignContent: 'start', gap: '.55rem' },
  // Phones read the dates in the facts line just below, so the eyebrow keeps only the company.
  [COMPACT]: { '& > [data-side] > header [data-dates]': { display: 'none' } },
  [ROOMY]: { paddingTop: '2rem' },
  [TABLET]: { gridTemplate: 'auto auto minmax(0, 1fr) / 1fr', rowGap: '.9rem', '& > [data-side]': { gridRow: 'auto' } },
  [NARROW]: {
    gridTemplate: 'auto auto minmax(0, 1fr) / 1fr',
    gap: '.4rem',
    paddingTop: '.6rem',
    '@media (max-height: 600px)': { gap: '.3rem', paddingTop: '.4rem' },
    '& > [data-side]': { gridRow: 'auto' },
    '& > [data-side] > header': { gap: '.3rem' }
  },
  [LANDSCAPE]: {
    alignSelf: 'stretch',
    gridTemplate: 'auto auto minmax(0, 1fr) / 1fr',
    gap: '.15rem',
    borderTop: 0,
    paddingTop: 0,
    '& > [data-side]': { gridRow: 'auto' },
    '& > [data-side] > header': { gap: '.1rem' },
    '& > [data-side] > header p': { fontSize: '.6875rem', lineHeight: 1.2 }
  }
} ) );

export const RoleTitle = styled( Typography )( ( { theme } ) => ( {
  margin: 0,
  color: theme.palette.text.primary,
  fontSize: '1.75rem',
  fontWeight: 580,
  letterSpacing: '-.035em',
  lineHeight: 1.08,
  textWrap: 'balance',
  [NARROW]: { fontSize: '1.25rem' },
  [LANDSCAPE]: { fontSize: '1.0625rem' }
} ) );

export const FactLabel = styled( Box )( ( { theme } ) => ( {
  margin: 0,
  color: theme.palette.text.secondary,
  fontFamily: 'var(--portfolio-mono), monospace',
  fontSize: '.6875rem',
  fontWeight: 600,
  letterSpacing: '.08em',
  lineHeight: 1.3,
  textTransform: 'uppercase'
} ) );

export const FactValue = styled( Box )( ( { theme } ) => ( {
  overflowWrap: 'anywhere',
  color: theme.palette.text.primary,
  fontSize: '.875rem',
  fontWeight: 600,
  lineHeight: 1.35,
  [ROOMY]: { fontSize: '.9375rem' }
} ) );

export const RoleFacts = styled( Box )( ( { theme } ) => ( {
  ...enterItems( '& > li:nth-child({n})', { count: 4, step: 60, base: 160, duration: 400 } ),
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  margin: '.6rem 0 0',
  padding: 0,
  listStyle: 'none',
  borderTop: `1px solid ${theme.palette.divider}`,
  '& > li': {
    minWidth: 0,
    display: 'grid',
    alignContent: 'start',
    gap: '.25rem',
    padding: '.7rem .75rem .7rem 0',
    borderBottom: `1px solid ${theme.palette.divider}`
  },
  '& > li:nth-of-type(even)': { borderLeft: `1px solid ${theme.palette.divider}`, paddingLeft: '.75rem' },
  // An odd last fact takes the whole row instead of leaving a half-empty one.
  '& > li:last-child:nth-of-type(odd)': { gridColumn: '1 / -1' },
  [ROOMY]: { marginTop: '1rem', '& > li': { gap: '.3rem', paddingBlock: '1rem' } },
  [TABLET]: {
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    marginTop: '.4rem',
    '& > li:last-child:nth-of-type(odd)': { gridColumn: 'auto' },
    '& > li + li': { borderLeft: `1px solid ${theme.palette.divider}`, paddingLeft: '.75rem' }
  },
  // Small screens: one line of values, e.g. "2 yrs 1 mo · Japan · Drone operations".
  [COMPACT]: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '.1rem .45rem',
    margin: 0,
    border: 0,
    '& > li, & > li:nth-of-type(even)': { display: 'block', padding: 0, border: 0 },
    '& > li + li::before': { marginRight: '.45rem', content: '"·"', color: theme.palette.text.secondary },
    // Period and market: what fits one line on a phone.
    '& > li:nth-of-type(n+3)': { display: 'none' },
    '& span:first-of-type': { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' },
    '& span:last-of-type': { color: theme.palette.text.secondary, fontWeight: 560, ...META_TEXT }
  }
} ) );

export const PanelTabs = styled( Box )( ( { theme } ) => ( {
  position: 'relative',
  alignSelf: 'start',
  display: 'grid',
  gridTemplateColumns: 'repeat(var(--count, 2), minmax(0, 1fr))',
  borderBottom: `1px solid ${theme.palette.divider}`,
  // One underline that slides to the selected tab (`--active` is its index); transform only.
  '&::after': {
    position: 'absolute',
    bottom: -1,
    left: 0,
    width: 'calc(100% / var(--count, 2))',
    height: 2,
    content: '""',
    backgroundColor: theme.palette.primary.main,
    transform: 'translateX(calc(var(--active, 0) * 100%))',
    transition: `transform 320ms ${EASE_OUT}`
  }
} ) );

export const PanelTab = styled( Button )( ( { theme } ) => ( {
  position: 'relative',
  minWidth: 0,
  minHeight: 40,
  borderRadius: '8px 8px 0 0',
  padding: '.25rem 0',
  color: theme.palette.text.secondary,
  fontSize: '.875rem',
  fontWeight: 560,
  textTransform: 'none',
  transition: 'color 200ms ease',
  '&[aria-selected="true"]': { color: theme.palette.text.primary, fontWeight: 650 },
  '@media (max-width: 900px)': { minHeight: 44, fontSize: '.8125rem' },
  [LANDSCAPE]: { minHeight: 36 }
} ) );

export const RolePanel = styled( AnimatedPanel )( {
  minHeight: 0,
  display: 'grid',
  alignContent: 'start',
  gap: '.85rem',
  paddingTop: '.9rem',
  // The projects panel fills the rest of the screen so the image slider can take what is left.
  '&[data-panel="projects"]': { gridTemplateRows: 'minmax(0, 1fr)', alignContent: 'stretch' },
  [NARROW]: { gap: '.45rem', paddingTop: '.5rem' },
  [LANDSCAPE]: { gap: '.2rem', paddingTop: '.25rem' }
} );

export const RoleOverview = styled( Box )( {
  display: 'grid',
  gap: 'clamp(.85rem, 2.2vh, 1.35rem)',
  '& > p': { maxWidth: '62ch' },
  [COMPACT]: { gap: '.5rem' },
  [NARROW_SHORT]: { '& > p': { display: 'none' } },
  [SHORTER]: { '& > p': { display: 'none' } }
} );

export const OverviewBlock = styled( Box )( {
  display: 'grid',
  gap: '.45rem',
  [NARROW]: { gap: '.3rem' },
  [LANDSCAPE]: { gap: '.15rem' }
} );

export const NumberedList = styled( Box )( ( { theme } ) => ( {
  ...enterItems( '& > li:nth-child({n})', { count: 6, step: 80, base: 80 } ),
  display: 'grid',
  margin: 0,
  padding: 0,
  listStyle: 'none',
  '& li': { display: 'grid', gridTemplateColumns: '2rem minmax(0, 1fr)', gap: '.55rem', padding: '.55rem 0', borderTop: `1px solid ${theme.palette.divider}`, color: theme.palette.text.secondary, fontSize: '.9375rem', lineHeight: 1.45 },
  '& li > span:first-of-type': { color: theme.palette.primary.main, fontFamily: 'var(--portfolio-mono), monospace', fontSize: '.6875rem', lineHeight: 2 },
  [ROOMY]: { '& li': { padding: '.8rem 0' } },
  [NARROW]: { '& li': { gridTemplateColumns: '1.6rem minmax(0, 1fr)', gap: '.4rem', padding: '.4rem 0', fontSize: '.8125rem', lineHeight: 1.4 } },
  [LANDSCAPE]: { '& li': { padding: '.25rem 0', fontSize: '.8125rem' } }
} ) );

// A quiet one-line stack: names separated by dots, no chip outlines.
export const TagList = styled( Box )( ( { theme } ) => ( {
  ...enterItems( '& > li:nth-child({n})', { keyframe: popIn, count: 8, step: 40, base: 260, duration: 340 } ),
  display: 'flex',
  flexWrap: 'wrap',
  margin: 0,
  padding: 0,
  listStyle: 'none',
  color: theme.palette.text.secondary,
  fontFamily: 'var(--portfolio-mono), monospace',
  lineHeight: 1.5,
  ...META_TEXT,
  // The dot stays at the end of a line when the list wraps, never at the start of the next.
  '& li:not(:last-child)::after': { content: '"·"', margin: '0 .5em', color: theme.palette.text.disabled }
} ) );

export const CompanyProjects = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  gridTemplateColumns: 'minmax(150px, .42fr) minmax(0, 1fr)',
  gridTemplateRows: 'minmax(0, 1fr)',
  gap: theme.spacing( 2 ),
  minHeight: 0,
  '&[data-single]': { gridTemplateColumns: 'minmax(0, 1fr)' },
  [theme.breakpoints.down( 'sm' )]: { gridTemplateColumns: '1fr', gridTemplateRows: 'auto minmax(0, 1fr)', gap: theme.spacing( .75 ), '&[data-single]': { gridTemplateRows: 'minmax(0, 1fr)' } },
  [LANDSCAPE]: { gridTemplateColumns: 'minmax(132px, .36fr) minmax(0, 1fr)', gap: '.6rem' }
} ) );

// The picker column of a role with several projects; the image tile sits under it.
export const ProjectAside = styled( Box )( ( { theme } ) => ( {
  minWidth: 0,
  display: 'grid',
  alignContent: 'start',
  gap: theme.spacing( 2 )
} ) );

export const ProjectSelector = styled( Box )( ( { theme } ) => ( {
  ...enterItems( '& > li:nth-child({n})', { count: 6, step: 70, base: 60, duration: 400 } ),
  display: 'grid',
  alignContent: 'start',
  gap: theme.spacing( .5 ),
  margin: 0,
  padding: 0,
  listStyle: 'none',
  '& .MuiButton-root': { width: '100%', minHeight: 40, justifyContent: 'flex-start', border: `1px solid ${theme.palette.divider}`, borderRadius: 8, color: theme.palette.text.secondary, padding: '.3rem .7rem', fontSize: '.8125rem', lineHeight: 1.2, textAlign: 'left', textTransform: 'none' },
  '& .MuiButton-root[aria-current="true"]': { borderColor: theme.palette.primary.main, color: theme.palette.text.primary, fontWeight: 620, backgroundColor: alpha( theme.palette.primary.main, .08 ) },
  // The narrowest phones show just the project name; the years sit on the timeline above.
  '@media (max-width: 360px)': { '& [data-years]': { display: 'none' } },
  [theme.breakpoints.down( 'sm' )]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
  [LANDSCAPE]: { gap: '.2rem', '& .MuiButton-root': { minHeight: 36, padding: '.15rem .4rem', fontSize: '.6875rem' } }
} ) );

export const ProjectSummary = styled( Box )( ( { theme } ) => ( {
  minHeight: 0,
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing( .75 ),
  '[data-single] > &': { paddingLeft: 0, borderLeft: 0 },
  paddingLeft: theme.spacing( 2 ),
  borderLeft: `1px solid ${theme.palette.divider}`,
  '& h3': { margin: 0, color: theme.palette.text.primary, fontSize: '1.5rem', fontWeight: 600, letterSpacing: '-.025em', lineHeight: 1.15 },
  '& p': { margin: 0 },
  '& > ul': { marginTop: theme.spacing( .75 ) },
  [theme.breakpoints.down( 'sm' )]: { gap: theme.spacing( .5 ), paddingLeft: 0, borderLeft: 0, '& h3': { fontSize: '1.125rem' }, '& > p': { fontSize: '.8125rem', lineHeight: 1.4 } },
  [NARROW_SHORT]: { '& > ul': { display: 'none' } },
  [SHORTER]: { '& > ul': { display: 'none' } },
  [LANDSCAPE]: { gap: '.2rem', paddingLeft: '.55rem', '& h3': { fontSize: '.9375rem' }, '& > p': { display: '-webkit-box', overflow: 'hidden', fontSize: '.75rem', lineHeight: 1.3, WebkitBoxOrient: 'vertical', WebkitLineClamp: 2 } }
} ) );

// The project's images, in the room left under both columns. Only the wide layout has that
// room; elsewhere the "N images" button by the title opens the viewer instead.
// The project's images in the room left under the role facts; they fade in on each project.
export const RoleGallery = styled( Box )( ( { theme } ) => ( {
  display: 'none',
  [MEDIA_BESIDE]: {
    flex: '1 1 0',
    minHeight: 0,
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    paddingTop: theme.spacing( 3 ),
    animation: `${riseIn} 420ms ${EASE_OUT} 120ms backwards`,
    // Under the facts the image starts at the column's edge rather than floating in its middle.
    '& [data-size="inline"]': { justifyContent: 'flex-start' }
  }
} ) );

// The project's client (and period, when the role has several projects): what the role column does not say.
export const ProjectMeta = styled( Typography )( ( { theme } ) => ( {
  color: theme.palette.text.secondary,
  fontSize: '.875rem',
  lineHeight: 1.4,
  [NARROW_SHORT]: { display: 'none' },
  [SHORTER]: { display: 'none' }
} ) );

// The title and, when the slider has no room, the button that opens the images.
export const ProjectTitle = styled( Box )( ( { theme } ) => ( {
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  gap: theme.spacing( 1.5 ),
  minWidth: 0,
  '& [data-actions]': { flexShrink: 0, display: 'flex', alignItems: 'center', gap: theme.spacing( 1 ) },
  '& [data-live]': { color: theme.palette.text.primary, fontSize: '.875rem', fontWeight: 500, textDecoration: 'underline', textUnderlineOffset: 3, whiteSpace: 'nowrap' },
  // Short screens keep the title on as few lines as possible; the live link waits for more room.
  [NARROW_SHORT]: { '& [data-live]': { display: 'none' } },
  [SHORTER]: { '& [data-live]': { display: 'none' } }
} ) );

// "My part:" leads in; the sentence reads at the summary's weight, not as a second heading.
// "My part" lines beside the label: one reads as a sentence, several as a quiet bulleted list
// that scrolls past its count.
export const PartList = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  gap: '.25rem',
  margin: 0,
  padding: 0,
  listStyle: 'none',
  '& > li': { position: 'relative', paddingLeft: '.9rem' },
  '& > li::before': { position: 'absolute', top: '.6em', left: 0, width: 5, height: 5, content: '""', borderRadius: '50%', backgroundColor: theme.palette.primary.main },
  '& > li:only-child': { paddingLeft: 0 },
  '& > li:only-child::before': { display: 'none' }
} ) );

export const MyPart = styled( Typography )( ( { theme } ) => ( {
  // The label sits beside the lines, so the list adds no line of its own.
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  columnGap: '.4rem',
  alignItems: 'baseline',
  color: theme.palette.text.secondary,
  fontSize: '.9375rem',
  lineHeight: 1.5,
  '& > span': { color: theme.palette.text.primary, fontWeight: 600 },
  [NARROW]: { '&&': { fontSize: '.8125rem', lineHeight: 1.4 } },
  [LANDSCAPE]: { '&&': { fontSize: '.75rem' } }
} ) );
