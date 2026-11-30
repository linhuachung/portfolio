'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import NextLink from 'next/link';

/** A page that does not exist: says so plainly and offers the way back, in the site's theme. */
export default function NotFoundView() {
  return (
    <Box
      component="main"
      sx={ {
        minHeight: '100dvh',
        display: 'grid',
        placeContent: 'center',
        gap: 2,
        padding: 3,
        color: 'text.primary',
        backgroundColor: 'background.default',
        textAlign: 'center'
      } }
    >
      <Typography component="p" sx={ { color: 'text.secondary', fontFamily: 'var(--font-jetbrainsMono), monospace', fontSize: '.8rem', letterSpacing: '.08em' } }>404</Typography>
      <Typography component="h1" sx={ { fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', fontWeight: 600, letterSpacing: '-.02em' } }>This page does not exist.</Typography>
      <Typography component="p" sx={ { color: 'text.secondary' } }>The link may be old or mistyped.</Typography>
      <Box sx={ { display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1, mt: 1 } }>
        <Button component={ NextLink } href="/" variant="contained" disableElevation sx={ { bgcolor: 'text.primary', color: 'background.default', '&:hover': { bgcolor: 'text.primary', opacity: .9 } } }>Go to the home page</Button>
        <Button component={ NextLink } href="/resume" variant="outlined" color="inherit">See the résumé</Button>
        <Button component={ NextLink } href="/contact" variant="outlined" color="inherit">Contact</Button>
      </Box>
    </Box>
  );
}
