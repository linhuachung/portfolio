import MuiLink from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import NextLink from 'next/link';
import { SectionHeading } from '@/features/admin-shell/styles/Admin.styles';
import { fileNameFromUrl } from '../../utils/profile-display';
import {
  ProfileFact,
  ProfileFacts,
  ProfileFormGrid,
  ProfileReadOnlyRoot,
  ProfileSection,
  ProfileStack
} from '../../styles/Profile.styles';

const fallback = 'Not added';

function textValue( value ) {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

function FactList( { label, items } ) {
  return (
    <ProfileFacts component="dl" aria-label={ label }>
      { items.map( item => (
        <ProfileFact key={ item.label }>
          <Typography component="dt">{ item.label }</Typography>
          <Typography component="dd">{ item.value }</Typography>
        </ProfileFact>
      ) ) }
    </ProfileFacts>
  );
}

/** The account at a glance; the public title, links and location live in Site text. */
export default function ProfileReadOnlyView( { profile } ) {
  const cvName = fileNameFromUrl( profile?.cvPath );

  return (
    <ProfileReadOnlyRoot data-testid="profile-read-view">
      <ProfileFormGrid>
        <ProfileSection>
          <SectionHeading component="h2">Account</SectionHeading>
          <FactList
            label="Account"
            items={ [
              { label: 'Name', value: textValue( profile?.name ) },
              { label: 'Email', value: textValue( profile?.email ) },
              { label: 'Used for', value: 'Signing in, and as the sender of your replies to messages' }
            ] }
          />
        </ProfileSection>

        <ProfileStack>
          <ProfileSection>
            <SectionHeading component="h2">Files</SectionHeading>
            <FactList
              label="Files"
              items={ [
                {
                  label: 'CV (PDF)',
                  value: cvName ? <MuiLink href={ profile.cvPath } target="_blank" rel="noreferrer">{ cvName }</MuiLink> : fallback
                },
                { label: 'Profile photo', value: profile?.avatar ? 'Uploaded' : fallback }
              ] }
            />
          </ProfileSection>

          <ProfileSection>
            <SectionHeading component="h2">Links</SectionHeading>
            <FactList
              label="Links"
              items={ [
                { label: 'Title, links and location', value: <MuiLink component={ NextLink } href="/admin/site-text">Edited in Site text › Name and introduction</MuiLink> }
              ] }
            />
          </ProfileSection>
        </ProfileStack>
      </ProfileFormGrid>
    </ProfileReadOnlyRoot>
  );
}
