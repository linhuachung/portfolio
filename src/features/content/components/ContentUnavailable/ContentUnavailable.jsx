import Box from '@mui/material/Box';
import MuiLink from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { CV_LINKS } from '@/features/portfolio/constants/resume';

/** Shown only when the content API has never answered on this server. */
export default function ContentUnavailable() {
  return (
    <Box sx={ { minHeight: '100%', display: 'grid', placeItems: 'center', p: 3 } }>
      <Box sx={ { maxWidth: 460, display: 'grid', gap: 1.5 } }>
        <Typography component="h1" sx={ { fontSize: '1.6rem', fontWeight: 600 } }>This page could not load right now.</Typography>
        <Typography component="p" sx={ { color: 'text.secondary', lineHeight: 1.6 } }>
          Please try again in a minute. The CV is still available:
          { ' ' }
          <MuiLink href={ CV_LINKS.view }>read it online</MuiLink>
          { ' or ' }
          <MuiLink href={ CV_LINKS.download }>download the PDF</MuiLink>
          .
        </Typography>
      </Box>
    </Box>
  );
}
