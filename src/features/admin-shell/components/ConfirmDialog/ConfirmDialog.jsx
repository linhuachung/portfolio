'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { inkButtonSx } from '../../styles/Admin.styles';
import AdminDialog from '../AdminDialog';

const dangerSx = {
  bgcolor: 'error.main',
  color: 'error.contrastText',
  boxShadow: 'none',
  '&:hover': { bgcolor: 'error.main', opacity: .9, boxShadow: 'none' }
};

/** A yes or no question in the admin's own dialog, replacing window.confirm. */
export default function ConfirmDialog( { open, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', danger = false, onAnswer } ) {
  return (
    <AdminDialog
      open={ open }
      onClose={ () => onAnswer( false ) }
      title={ title }
      size="sm"
      labelId="confirm-dialog-title"
      role="alertdialog"
      footer={ (
        <Box sx={ { display: 'flex', gap: 1, ml: 'auto' } }>
          <Button color="inherit" onClick={ () => onAnswer( false ) }>{ cancelLabel }</Button>
          <Button variant="contained" onClick={ () => onAnswer( true ) } sx={ danger ? dangerSx : inkButtonSx } autoFocus>{ confirmLabel }</Button>
        </Box>
      ) }
    >
      <Typography component="p" sx={ { fontSize: '.95rem', lineHeight: 1.6 } }>{ message }</Typography>
    </AdminDialog>
  );
}
