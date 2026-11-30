'use client';

import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import InputBase from '@mui/material/InputBase';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { alpha, styled } from '@mui/material/styles';
import { FILE_UPLOAD } from '@/features/uploads/constants/file-upload';
import { fileBytesMatch } from '@/features/uploads/utils/image-signature';
import axiosInstance from '@/shared/api/http-client';
import { useRef, useState } from 'react';

const KINDS = {
  image: { endpoint: '/api/admin/upload/image', accept: FILE_UPLOAD.IMAGE.ACCEPTED_TYPES, maxBytes: FILE_UPLOAD.IMAGE.MAX_SIZE_BYTES, hint: `PNG, JPG or WebP, up to ${FILE_UPLOAD.IMAGE.MAX_SIZE_MB} MB` },
  pdf: { endpoint: '/api/admin/upload/cv', accept: FILE_UPLOAD.CV.ACCEPTED_TYPES, maxBytes: FILE_UPLOAD.CV.MAX_SIZE_BYTES, hint: `PDF, up to ${FILE_UPLOAD.CV.MAX_SIZE_MB} MB` }
};

const Frame = styled( Box )( ( { theme } ) => ( {
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  alignItems: 'center',
  gap: theme.spacing( 1.5 ),
  padding: theme.spacing( 1.25 ),
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: 8,
  '& [data-thumb]': {
    width: 56,
    height: 56,
    display: 'grid',
    placeItems: 'center',
    overflow: 'hidden',
    borderRadius: 6,
    color: theme.palette.text.secondary,
    backgroundColor: alpha( theme.palette.text.primary, .06 ),
    '& img': { width: '100%', height: '100%', objectFit: 'contain' }
  }
} ) );
const HiddenInput = styled( InputBase )( { display: 'none' } );

/**
 * One uploaded file (an image or a PDF): shows what is stored, uploads a replacement to storage
 * and writes its address. `onImageSize` receives the image's natural size when it loads.
 */
export default function UploadField( { label, value, onChange, kind = 'image', helperText, onImageSize, required = false, error } ) {
  const config = KINDS[kind];
  const inputRef = useRef( null );
  const [busy, setBusy] = useState( false );
  const [problem, setProblem] = useState( '' );
  // Only a file uploaded here reports its size; opening a stored record changes nothing.
  const justUploaded = useRef( false );
  const fileName = value ? decodeURIComponent( value.split( '/' ).pop() ).replace( /^(IMG|CV)_\d+_/, '' ) : '';

  const upload = async file => {
    if ( !file ) {return;}
    if ( !config.accept.includes( file.type ) || !( await fileBytesMatch( file, kind ) ) ) {
      setProblem( kind === 'pdf' ? 'Choose a PDF file.' : 'Choose a PNG, JPG or WebP image.' );
      return;
    }
    if ( file.size > config.maxBytes ) {
      setProblem( `The file is too large (${config.hint}).` );
      return;
    }
    setBusy( true );
    setProblem( '' );
    try {
      const form = new FormData();
      form.append( 'file', file );
      const response = await axiosInstance.post( config.endpoint, form, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 60000 } );
      const path = response?.data?.path;
      if ( typeof path !== 'string' || !path ) {throw new Error( 'The upload service returned no file address.' );}
      justUploaded.current = true;
      onChange( path );
    } catch ( uploadError ) {
      setProblem( uploadError?.response?.data?.message || uploadError?.message || 'Upload failed.' );
    } finally {
      setBusy( false );
    }
  };

  return (
    <Box sx={ { display: 'grid', gap: .75 } }>
      <Typography component="p" sx={ { fontSize: '.8rem', fontWeight: 600, color: error ? 'error.main' : 'text.secondary' } }>
        { label }
        { required ? ' *' : '' }
      </Typography>
      <Frame sx={ error ? { borderColor: 'error.main' } : undefined } data-invalid={ error ? 'true' : undefined } tabIndex={ error ? -1 : undefined } role={ error ? 'group' : undefined } aria-label={ error ? `${label}: ${error}` : undefined }>
        <Box data-thumb>
          { busy ? <CircularProgress size={ 22 } color="inherit" aria-label={ `Uploading ${label}` } /> : value && kind === 'image' ? (
            <Box
              component="img"
              src={ value }
              alt=""
              onLoad={ event => {
                if ( !justUploaded.current ) {return;}
                justUploaded.current = false;
                onImageSize?.( { width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight } );
              } }
            />
          ) : <InsertDriveFileOutlinedIcon /> }
        </Box>
        <Box sx={ { minWidth: 0, display: 'grid', gap: .5 } }>
          { value ? (
            <Link href={ value } target="_blank" rel="noreferrer" sx={ { overflowWrap: 'anywhere', fontSize: '.85rem' } }>{ fileName }</Link>
          ) : <Typography component="p" sx={ { color: 'text.secondary', fontSize: '.85rem' } }>{ required ? 'No file yet' : 'No file (optional)' }</Typography> }
          <Box sx={ { display: 'flex', flexWrap: 'wrap', gap: .5 } }>
            <Button size="small" variant="outlined" color="inherit" startIcon={ <UploadFileOutlinedIcon /> } onClick={ () => inputRef.current?.click() } disabled={ busy }>
              { value ? 'Replace' : 'Upload' }
            </Button>
            { value && !required && (
              <Button size="small" color="error" startIcon={ <DeleteOutlineOutlinedIcon /> } onClick={ () => onChange( '' ) } disabled={ busy }>Remove</Button>
            ) }
          </Box>
        </Box>
      </Frame>
      <Typography component="p" role={ problem || error ? 'alert' : undefined } sx={ { fontSize: '.78rem', color: problem || error ? 'error.main' : 'text.secondary' } }>
        { problem || error || helperText || config.hint }
      </Typography>
      <HiddenInput
        type="file"
        inputRef={ inputRef }
        onChange={ event => {
          upload( event.target.files?.[0] );
          event.target.value = '';
        } }
        inputProps={ { accept: config.accept.join( ',' ), tabIndex: -1, 'aria-hidden': true } }
      />
    </Box>
  );
}
