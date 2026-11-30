import Typography from '@mui/material/Typography';
import FileUpload from '@/features/uploads/components/FileUpload';
import { FormSection, SectionHeading } from '@/features/admin-shell/styles/Admin.styles';

/** The résumé PDF behind every "Download CV" button on the site. */
export default function HomepageContentSection( { control, watch, setValue, setError, disabled = false } ) {
  return (
    <FormSection>
      <SectionHeading component="h2">Résumé file</SectionHeading>
      <Typography component="p" sx={ { color: 'text.secondary', fontSize: '.82rem', lineHeight: 1.45 } }>Every “Download CV” button on the site serves this PDF.</Typography>

      <FileUpload
        control={ control }
        name="cvPath"
        watch={ watch }
        setValue={ setValue }
        setError={ setError }
        accept=".pdf"
        maxSizeMB={ 10 }
        disabled={ disabled }
      />
    </FormSection>
  );
}
