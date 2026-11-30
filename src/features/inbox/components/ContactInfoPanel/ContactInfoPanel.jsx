'use client';

import { SERVICE_LABELS } from '@/features/contact/constants/services';
import { formatPhoneForDisplayWithCountry, generateTelLink } from '@/shared/utils/phone';
import Typography from '@mui/material/Typography';
import { DetailValue, Section, SectionLabel } from '../../styles/ContactDetail.styles';
import { DetailLink, DetailList } from './ContactInfoPanel.styles';

const receivedFormatter = new Intl.DateTimeFormat( 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' } );

export default function ContactInfoPanel( { contact } ) {
  return (
    <Section component="section" aria-label="Details">
      <SectionLabel component="h3">Details</SectionLabel>
      <DetailList component="dl">
        <Typography component="dt">Email</Typography>
        <Typography component="dd"><DetailLink href={ `mailto:${contact.email}` }>{ contact.email }</DetailLink></Typography>
        { contact.phone && (
          <>
            <Typography component="dt">Phone</Typography>
            <Typography component="dd"><DetailLink href={ generateTelLink( contact.phone ) }>{ formatPhoneForDisplayWithCountry( contact.phone ) }</DetailLink></Typography>
          </>
        ) }
        <Typography component="dt">Topic</Typography>
        <DetailValue component="dd">{ SERVICE_LABELS[contact.service] || 'General message' }</DetailValue>
        <Typography component="dt">Received</Typography>
        <DetailValue component="dd">{ receivedFormatter.format( new Date( contact.createdAt ) ) }</DetailValue>
      </DetailList>
    </Section>
  );
}
