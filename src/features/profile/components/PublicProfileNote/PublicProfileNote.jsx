import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import NextLink from 'next/link';
import { FormSection, SectionHeading } from '@/features/admin-shell/styles/Admin.styles';

/** Where the public name, title, links and location are edited, so there is one place for each. */
export default function PublicProfileNote() {
  return (
    <FormSection>
      <SectionHeading component="h2">On the public site</SectionHeading>
      <Typography component="p" sx={ { color: 'text.secondary', fontSize: '.85rem', lineHeight: 1.5 } }>
        Your title, location, LinkedIn, GitHub, contact email and the home page introduction are edited in one place: Site text › Name and introduction.
      </Typography>
      <Button component={ NextLink } href="/admin/site-text" variant="outlined" color="inherit" endIcon={ <ArrowForwardOutlinedIcon /> } sx={ { justifySelf: 'start' } }>
        Open Site text
      </Button>
    </FormSection>
  );
}
