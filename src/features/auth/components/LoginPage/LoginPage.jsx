'use client';

import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import MuiLink from '@mui/material/Link';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Toast from '@/shared/components/Toast';
import useTheme from '@/shared/hooks/useTheme';
import { ADMIN_ENDPOINT } from '@/shared/api/endpoints';
import { TOAST_STATUS } from '@/shared/constants/toast';
import axiosInstance from '@/shared/api/http-client';
import { validationAdminLoginSchema } from '../../schemas/login-schema';
import { yupResolver } from '@hookform/resolvers/yup';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { useState } from 'react';
import {
  LoginBar,
  LoginColumn,
  LoginFooter,
  LoginLede,
  LoginMain,
  LoginNote,
  LoginRoot,
  LoginTitle,
  LoginWordmark
} from './LoginPage.styles';

function AdminLogin() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [showPassword, setShowPassword] = useState( false );
  const form = useForm( {
    resolver: yupResolver( validationAdminLoginSchema ),
    mode: 'onChange'
  } );

  const {
    formState: { isSubmitting },
    control,
    handleSubmit,
    reset
  } = form;

  const onSubmit = async ( credentials ) => {
    try {
      await axiosInstance.post( ADMIN_ENDPOINT.LOGIN, credentials );
      reset( { username: '', password: '' } );
      router.push( '/admin' );
    } catch ( error ) {
      Toast( {
        // No response means the request never reached the server; it says nothing about the password.
        title: !error.response ? 'Could not reach the server. Check your connection and try again.' : error.response.data?.message || 'Wrong username or password.',
        type: TOAST_STATUS.error
      } );
    }
  };

  const themeLabel = theme === 'dark' ? 'Use light theme' : 'Use dark theme';

  return (
    <LoginRoot>
      <LoginBar component="header">
        <LoginWordmark component="p">
          Lin Hua Chung
          { ' ' }
          <Box component="span">/ admin</Box>
        </LoginWordmark>
        <IconButton onClick={ toggleTheme } aria-label={ themeLabel } title={ themeLabel } size="small">
          { theme === 'dark' ? <LightModeOutlinedIcon fontSize="small" /> : <DarkModeOutlinedIcon fontSize="small" /> }
        </IconButton>
        <MuiLink component={ NextLink } href="/" underline="hover" color="text.secondary" sx={ { fontSize: '.88rem' } }>← chunglh.com</MuiLink>
      </LoginBar>

      <LoginMain component="main">
        <LoginColumn component="form" onSubmit={ handleSubmit( onSubmit ) } noValidate aria-labelledby="sign-in-title">
          <Box>
            <LoginTitle component="h1" id="sign-in-title">Sign in</LoginTitle>
            <LoginLede component="p">Messages, visitors and site settings for chunglh.com.</LoginLede>
          </Box>
          <Controller
            name="username"
            control={ control }
            defaultValue=""
            render={ ( { field, fieldState } ) => (
              <TextField
                { ...field }
                label="Username"
                autoComplete="username"
                disabled={ isSubmitting }
                error={ Boolean( fieldState.error ) }
                helperText={ fieldState.error?.message || ' ' }
                fullWidth
                slotProps={ { inputLabel: { shrink: true } } }
              />
            ) }
          />
          <Controller
            name="password"
            control={ control }
            defaultValue=""
            render={ ( { field, fieldState } ) => (
              <TextField
                { ...field }
                label="Password"
                type={ showPassword ? 'text' : 'password' }
                autoComplete="current-password"
                disabled={ isSubmitting }
                error={ Boolean( fieldState.error ) }
                helperText={ fieldState.error?.message || ' ' }
                fullWidth
                slotProps={ {
                  // The label stays above the field, so a value the browser fills in
                  // by itself never sits on top of it.
                  inputLabel: { shrink: true },
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton edge="end" onClick={ () => setShowPassword( current => !current ) } aria-label={ showPassword ? 'Hide password' : 'Show password' }>
                          { showPassword ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon /> }
                        </IconButton>
                      </InputAdornment>
                    )
                  }
                } }
              />
            ) }
          />
          <Button size="large" type="submit" variant="contained" color="inherit" fullWidth disabled={ isSubmitting } sx={ { bgcolor: 'text.primary', color: 'background.default', '&:hover': { bgcolor: 'text.primary', opacity: .9 } } }>
            { isSubmitting ? 'Signing in…' : 'Sign in' }
          </Button>
          <LoginNote component="p">After 10 wrong attempts, sign-in pauses for 15 minutes.</LoginNote>
        </LoginColumn>
      </LoginMain>

      <LoginFooter component="footer">
        <Typography component="span" sx={ { fontSize: 'inherit' } }>Sessions last one hour and renew while you work.</Typography>
        <Typography component="span" sx={ { fontSize: 'inherit' } }>Signing in also stops this browser from counting as a visitor.</Typography>
      </LoginFooter>
    </LoginRoot>
  );
}

export default AdminLogin;
