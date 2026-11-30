import Box from '@mui/material/Box';
import {
  StudioDescription,
  StudioEyebrow,
  StudioHeader,
  StudioPage,
  StudioTitle
} from '@/features/admin-shell/styles/ContentStudio.styles';
import InboxClientBoundary from '../InboxClient';

export default function ContactInboxPage() {
  return (
    <StudioPage>
      <StudioHeader>
        <Box>
          <StudioEyebrow component="p">Messages from the contact form</StudioEyebrow>
          <StudioTitle component="h1">Inbox</StudioTitle>
          <StudioDescription component="p">“To answer” holds every message without a reply, including ones you opened and left.</StudioDescription>
        </Box>
      </StudioHeader>
      <InboxClientBoundary />
    </StudioPage>
  );
}
