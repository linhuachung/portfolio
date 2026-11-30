'use client';

import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ShuffleOutlinedIcon from '@mui/icons-material/ShuffleOutlined';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import NextLink from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { fileNameFromUrl } from '../../utils/profile-display';
import { Cover, CoverCredit, CoverImage, HeroActions, HeroAvatar, HeroIdentity, HeroRoot, HeroText } from './ProfileHero.styles';

// Lorem Picsum serves a free, random photo for any seed. A new seed on every visit
// gives a new cover; if the service is down the cover stays a plain colour.
const coverUrl = seed => `https://picsum.photos/seed/${seed}/1600/480`;
const newSeed = () => Math.random().toString( 36 ).slice( 2, 10 );

export default function ProfileHero( { profile = {}, editing, onEdit, editDisabled } ) {
  const [seed, setSeed] = useState( '' );
  const [coverFailed, setCoverFailed] = useState( false );

  // Chosen after mount so the server render and the first client render match.
  useEffect( () => { setSeed( newSeed() ); }, [] );

  const shuffle = useCallback( () => {
    setCoverFailed( false );
    setSeed( newSeed() );
  }, [] );

  const cvName = fileNameFromUrl( profile.cvPath );
  const facts = [cvName ? 'CV uploaded' : 'No CV yet', profile.avatar ? 'Photo set' : 'No photo yet'];

  return (
    <HeroRoot component="section" aria-label="Profile">
      <Cover>
        { seed && !coverFailed && <CoverImage component="img" src={ coverUrl( seed ) } alt="" onError={ () => setCoverFailed( true ) } /> }
        { seed && !coverFailed && <CoverCredit component="span">Photo: Lorem Picsum</CoverCredit> }
        <Button size="small" variant="contained" color="inherit" startIcon={ <ShuffleOutlinedIcon fontSize="small" /> } onClick={ shuffle }>
          Show another photo
        </Button>
      </Cover>
      <HeroIdentity>
        <HeroAvatar
          src={ profile.avatar || undefined }
          alt={ profile.name ? `${profile.name}, profile photo` : 'Profile photo' }
          data-testid="profile-hero-avatar"
        >
          { ( profile.name || '?' ).trim().charAt( 0 ) }
        </HeroAvatar>
        <HeroText>
          <Typography component="h1">{ profile.name || 'Your name' }</Typography>
          <Typography component="p">{ profile.email || 'Add your email' }</Typography>
          <Typography component="p">{ facts.join( ' · ' ) }</Typography>
        </HeroText>
        <HeroActions>
          <Button component={ NextLink } href="/" target="_blank" rel="noreferrer" variant="outlined" color="inherit">See it as a visitor ↗</Button>
          { !editing && (
            <Button variant="contained" color="inherit" startIcon={ <EditOutlinedIcon /> } onClick={ onEdit } disabled={ editDisabled } data-primary>
              { editDisabled ? 'Database unavailable' : 'Edit profile' }
            </Button>
          ) }
        </HeroActions>
      </HeroIdentity>
    </HeroRoot>
  );
}
