'use client';

import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Typography from '@mui/material/Typography';
import axiosInstance from '@/shared/api/http-client';
import { useEffect, useState } from 'react';
import { AiToolbar } from './AiDraftToolbar.styles';

const TONES = [
  { value: 'professional', label: 'Professional' },
  { value: 'warm', label: 'Warm' },
  { value: 'concise', label: 'Concise' }
];

// Fetched once per page: which provider will receive the customer's text.
let providerRequest = null;
const loadProvider = () => {
  providerRequest ||= axiosInstance.get( '/api/admin/ai-provider' ).then( response => response.data ).catch( () => {
    providerRequest = null;
    return null;
  } );
  return providerRequest;
};

export default function AiDraftToolbar( { composer } ) {
  const busy = composer.generating || composer.sending;
  const generateLabel = composer.message.trim() ? 'Write again' : 'Write with AI';
  const [provider, setProvider] = useState( null );
  useEffect( () => {
    let active = true;
    loadProvider().then( info => { if ( active ) {setProvider( info );} } );
    return () => { active = false; };
  }, [] );
  const disclosure = provider?.configured === false
    ? 'AI drafting is off: add GROQ_API_KEY (free) on the server to turn it on.'
    : `Their message is sent to ${provider?.label || 'the AI provider'} only when you press Write with AI. Check the draft before sending.`;

  return (
    <AiToolbar>
      <Box sx={ { display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' } }>
        <Select
          value={ composer.tone }
          onChange={ event => composer.setTone( event.target.value ) }
          size="small"
          inputProps={ { 'aria-label': 'AI reply tone' } }
          disabled={ busy }
          sx={ { minWidth: 140 } }
        >
          { TONES.map( tone => <MenuItem key={ tone.value } value={ tone.value }>{ tone.label }</MenuItem> ) }
        </Select>
        <Button
          variant="outlined"
          color="inherit"
          onClick={ composer.draftWithAi }
          disabled={ busy || provider?.configured === false }
          aria-busy={ composer.generating }
          startIcon={ composer.generating ? <CircularProgress size={ 16 } color="inherit" aria-hidden="true" /> : <AutoAwesomeOutlinedIcon /> }
        >
          { composer.generating ? 'Writing…' : generateLabel }
        </Button>
      </Box>
      <Typography component="p">{ disclosure }</Typography>
    </AiToolbar>
  );
}
