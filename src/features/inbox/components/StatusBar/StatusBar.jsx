'use client';

import Loader from '@/shared/components/Loader';
import { AdminRow } from '@/features/admin-shell/styles/Admin.styles';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Typography from '@mui/material/Typography';

const STATUSES = [
  { value: 'pending', label: 'Not opened' },
  { value: 'read', label: 'Opened' },
  { value: 'replied', label: 'Answered' },
  { value: 'archived', label: 'Archived' }
];

export default function StatusBar( { contact, updating, onStatusChange, onTestChange } ) {
  return (
    <AdminRow sx={ { flexWrap: 'wrap', gap: 1, alignItems: 'flex-start' } }>
      <AdminRow sx={ { gap: 1, alignItems: 'flex-start' } }>
        <Box sx={ { display: 'grid', gap: .25 } }>
          <Select
            value={ contact.status }
            onChange={ event => onStatusChange( event.target.value ) }
            disabled={ updating }
            size="small"
            inputProps={ { 'aria-label': 'Contact status', title: 'Your own label for this message. Changing it does not send anything.' } }
            sx={ { width: 150 } }
          >
            { STATUSES.map( status => (
              <MenuItem key={ status.value } value={ status.value }>{ status.label }</MenuItem>
            ) ) }
          </Select>
          <Typography component="span" sx={ { color: 'text.secondary', fontSize: '.72rem', pl: .5 } }>Label only, sends nothing</Typography>
        </Box>
        { updating && <Loader type="ClipLoader" size={ 16 } /> }
      </AdminRow>
      <Button
        size="small"
        color="inherit"
        variant="outlined"
        onClick={ () => onTestChange( !contact.isTest ) }
        disabled={ updating }
      >
        { contact.isTest ? 'Not a test, count it' : 'Mark as test' }
      </Button>
    </AdminRow>
  );
}
