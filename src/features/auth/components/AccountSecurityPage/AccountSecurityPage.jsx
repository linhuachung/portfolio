'use client';

import { inkButtonSx } from '@/features/admin-shell/styles/Admin.styles';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import LockResetOutlinedIcon from '@mui/icons-material/LockResetOutlined';
import RadioButtonUncheckedOutlinedIcon from '@mui/icons-material/RadioButtonUncheckedOutlined';
import { PASSWORD_RULES } from '../../utils/password-rules';
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { ADMIN_ENDPOINT } from '@/shared/api/endpoints';
import axiosInstance from '@/shared/api/http-client';
import NextLink from 'next/link';
import { useState } from 'react';
import { SourceNotice, StudioDescription, StudioEyebrow, StudioHeader, StudioPage, StudioTitle } from '@/features/admin-shell/styles/ContentStudio.styles';
import { AccountGrid, FormActions, SecurityAside, SecurityForm } from './AccountSecurityPage.styles';

const initialFields = { currentPassword: '', newPassword: '', confirmPassword: '' };

export default function AccountSecurityPage() {
  const [fields, setFields] = useState( initialFields );
  const [errors, setErrors] = useState( {} );
  const [showPasswords, setShowPasswords] = useState( false );
  const [submitting, setSubmitting] = useState( false );
  const [complete, setComplete] = useState( false );
  const [requestError, setRequestError] = useState( '' );
  // Set by the first submit: from then on the mismatch check runs as you type.
  const [checkMatch, setCheckMatch] = useState( false );

  const updateField = event => {
    const { name, value } = event.target;
    const next = { ...fields, [name]: value };
    setFields( next );
    setErrors( current => {
      const updated = { ...current, [name]: '' };
      // Once the mismatch is shown, editing either password keeps it in step with both fields.
      if ( checkMatch && ( name === 'newPassword' || name === 'confirmPassword' ) ) {
        updated.confirmPassword = next.confirmPassword && next.newPassword !== next.confirmPassword ? 'Passwords do not match' : '';
      }
      return updated;
    } );
  };

  const submit = async event => {
    event.preventDefault();
    setRequestError( '' );
    setCheckMatch( true );
    if ( fields.newPassword !== fields.confirmPassword ) {
      setErrors( { confirmPassword: 'Passwords do not match' } );
      return;
    }

    setSubmitting( true );
    try {
      await axiosInstance.post( ADMIN_ENDPOINT.CHANGE_PASSWORD, { currentPassword: fields.currentPassword, newPassword: fields.newPassword } );
      setFields( initialFields );
      setComplete( true );
    } catch ( error ) {
      const payload = error.response?.data;
      if ( !payload ) {setRequestError( 'Unable to reach the security service. Try again.' );}
      else if ( payload.data?.field ) {setErrors( { [payload.data.field]: payload.message } );}
      else {setRequestError( payload.message || 'Unable to change password.' );}
    } finally {
      setSubmitting( false );
    }
  };

  return (
    <StudioPage>
      <StudioHeader>
        <Box>
          <StudioEyebrow component="p">Account</StudioEyebrow>
          <StudioTitle component="h1">Password</StudioTitle>
          <StudioDescription component="p">Change the admin password. You will be signed out and sign in again with the new one.</StudioDescription>
        </Box>
      </StudioHeader>

      <SourceNotice>
        <SecurityOutlinedIcon aria-hidden="true" />
        <Box>
          <Typography component="p">After you change it</Typography>
          <Typography component="p">A successful password change clears this browser&apos;s admin cookies. Sign in again with the new password.</Typography>
        </Box>
      </SourceNotice>

      <AccountGrid>
        <SecurityForm component="form" onSubmit={ submit }>
          <Box component="header">
            <Typography component="h2" sx={ { fontSize: '1.25rem', fontWeight: 700 } }>Change password</Typography>
            <Typography component="p" sx={ { color: 'text.secondary', fontSize: '.84rem' } }>Use a unique password that is not shared with another account.</Typography>
          </Box>

          { requestError && <Alert severity="error">{ requestError }</Alert> }
          { complete ? (
            <Alert severity="success" icon={ <CheckCircleOutlineOutlinedIcon/> } action={ <Button component={ NextLink } href="/admin/login" color="inherit">Sign in</Button> }>
              Password changed. Your admin session has been signed out.
            </Alert>
          ) : (
            <>
              <TextField
                name="currentPassword"
                label="Current password"
                type={ showPasswords ? 'text' : 'password' }
                value={ fields.currentPassword }
                onChange={ updateField }
                error={ !!errors.currentPassword }
                helperText={ errors.currentPassword }
                autoComplete="current-password"
                required
                fullWidth
                slotProps={ { inputLabel: { shrink: true } } }
              />
              <TextField
                name="newPassword"
                label="New password"
                type={ showPasswords ? 'text' : 'password' }
                value={ fields.newPassword }
                onChange={ updateField }
                error={ !!errors.newPassword }
                helperText={ errors.newPassword }
                autoComplete="new-password"
                required
                fullWidth
                slotProps={ { inputLabel: { shrink: true }, htmlInput: { 'aria-describedby': 'password-rules' } } }
              />
              <Box component="ul" id="password-rules" aria-label="Password rules" aria-live="polite" sx={ { m: 0, p: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: .5, listStyle: 'none' } }>
                { PASSWORD_RULES.map( rule => {
                  const met = rule.test( fields.newPassword );
                  return (
                    <Box component="li" key={ rule.id } sx={ { display: 'flex', alignItems: 'center', gap: .75, fontSize: '.82rem', color: met ? 'success.main' : 'text.secondary' } }>
                      { met ? <CheckCircleOutlineOutlinedIcon fontSize="inherit" aria-hidden="true" /> : <RadioButtonUncheckedOutlinedIcon fontSize="inherit" aria-hidden="true" /> }
                      { `${rule.label}${met ? ' · done' : ''}` }
                    </Box>
                  );
                } ) }
              </Box>
              <TextField
                name="confirmPassword"
                label="Confirm new password"
                type={ showPasswords ? 'text' : 'password' }
                value={ fields.confirmPassword }
                onChange={ updateField }
                error={ !!errors.confirmPassword }
                helperText={ errors.confirmPassword }
                autoComplete="new-password"
                required
                fullWidth
                slotProps={ { inputLabel: { shrink: true }, input: { endAdornment: (
                  <InputAdornment position="end">
                    <IconButton type="button" aria-label={ showPasswords ? 'Hide passwords' : 'Show passwords' } onClick={ () => setShowPasswords( value => !value ) } edge="end">
                      { showPasswords ? <VisibilityOffOutlinedIcon/> : <VisibilityOutlinedIcon/> }
                    </IconButton>
                  </InputAdornment>
                ) } } }
              />
              <FormActions>
                <Button type="submit" variant="contained" startIcon={ <LockResetOutlinedIcon/> } disabled={ submitting } sx={ inkButtonSx }>
                  { submitting ? 'Updating…' : 'Update password' }
                </Button>
              </FormActions>
            </>
          ) }
        </SecurityForm>

        <SecurityAside component="aside">
          <Typography component="h2" sx={ { fontSize: '1.1rem', fontWeight: 700 } }>How sign-in is protected</Typography>
          <Box component="ul">
            <Box component="li">Your session lives in a cookie that page scripts cannot read</Box>
            <Box component="li">Sessions last one hour and renew while you work</Box>
            <Box component="li">Too many wrong passwords pause sign-in for 15 minutes</Box>
            <Box component="li">Every admin page and API checks that you are signed in</Box>
            <Box component="li">Errors never show server details to visitors</Box>
          </Box>
        </SecurityAside>
      </AccountGrid>
    </StudioPage>
  );
}
