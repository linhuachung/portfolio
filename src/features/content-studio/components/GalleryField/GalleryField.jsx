'use client';

import AddPhotoAlternateOutlinedIcon from '@mui/icons-material/AddPhotoAlternateOutlined';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { MAX_PROJECT_IMAGES } from '@/features/content/utils/project-gallery';
import { FILE_UPLOAD } from '@/features/uploads/constants/file-upload';
import { fileBytesMatch } from '@/features/uploads/utils/image-signature';
import axiosInstance from '@/shared/api/http-client';
import { useEffect, useRef, useState } from 'react';
import { GroupLabel } from '../ShapeField/ShapeField.styles';
import { CardActions, DropZone, GalleryGrid, GalleryRoot, HiddenInput, ImageCard, Thumb, ThumbBadge, ThumbOverlay } from './GalleryField.styles';

const { ACCEPTED_TYPES, MAX_SIZE_BYTES, MAX_SIZE_MB } = FILE_UPLOAD.IMAGE;
const labelAbove = { inputLabel: { shrink: true } };

async function uploadImage( file ) {
  // A renamed file (a .txt saved as .png) is caught here, before it is sent.
  if ( !( await fileBytesMatch( file, 'image' ) ) ) {throw new Error( 'Not a PNG, JPG or WebP image.' );}
  const form = new FormData();
  form.append( 'file', file );
  const response = await axiosInstance.post( '/api/admin/upload/image', form, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 60000 } );
  const path = response?.data?.path;
  if ( typeof path !== 'string' || !path ) {throw new Error( 'The upload service returned no image address.' );}
  return path;
}

const fileProblem = file => {
  if ( !ACCEPTED_TYPES.includes( file.type ) ) {return 'Not a PNG, JPG or WebP image.';}
  if ( file.size > MAX_SIZE_BYTES ) {return `Larger than ${MAX_SIZE_MB} MB.`;}
  return '';
};

/**
 * Up to five project images: pick or drop files, each uploads at once and shows here;
 * the first image is the cover. Drag cards (or use the arrows) to reorder. Each image
 * needs a short description for people who cannot see it. Saving the dialog publishes.
 */
export default function GalleryField( { value, onChange, defaultAlt = '', showLabel = true } ) {
  const images = Array.isArray( value ) ? value : [];
  const [pending, setPending] = useState( [] );
  const [notice, setNotice] = useState( '' );
  const [dropping, setDropping] = useState( false );
  const [dragIndex, setDragIndex] = useState( null );
  const [overIndex, setOverIndex] = useState( null );
  const inputRef = useRef( null );
  // Uploads finish after later renders: they add to the newest list through the newest onChange.
  const latest = useRef( { images, onChange } );
  latest.current = { images, onChange, defaultAlt };
  const previews = useRef( new Set() );

  useEffect( () => () => previews.current.forEach( url => URL.revokeObjectURL( url ) ), [] );

  const uploading = pending.filter( item => !item.error ).length;
  const room = MAX_PROJECT_IMAGES - images.length - uploading;

  const update = next => {
    latest.current.images = next;
    latest.current.onChange( next );
  };

  const addFiles = fileList => {
    const files = [...( fileList || [] )];
    if ( !files.length ) {return;}
    const accepted = files.slice( 0, Math.max( room, 0 ) );
    const skipped = files.length - accepted.length;
    setNotice( skipped ? `A project shows at most ${MAX_PROJECT_IMAGES} images, so ${skipped} ${skipped === 1 ? 'file was' : 'files were'} left out.` : '' );
    accepted.forEach( file => {
      const id = `${Date.now()}-${Math.random()}`;
      const preview = URL.createObjectURL( file );
      previews.current.add( preview );
      const problem = fileProblem( file );
      setPending( current => [...current, { id, name: file.name, preview, error: problem }] );
      if ( problem ) {return;}
      uploadImage( file )
        .then( src => {
          update( [...latest.current.images, { src, alt: latest.current.defaultAlt }] );
          setPending( current => current.filter( item => item.id !== id ) );
          URL.revokeObjectURL( preview );
          previews.current.delete( preview );
        } )
        .catch( error => {
          const message = error?.response?.data?.message || error?.message || 'Upload failed.';
          setPending( current => current.map( item => ( item.id === id ? { ...item, error: message } : item ) ) );
        } );
    } );
  };

  const dismiss = id => setPending( current => current.filter( item => {
    if ( item.id === id ) {URL.revokeObjectURL( item.preview );}
    return item.id !== id;
  } ) );

  const move = ( from, to ) => {
    if ( to < 0 || to >= images.length || from === to ) {return;}
    const next = [...images];
    const [moved] = next.splice( from, 1 );
    next.splice( to, 0, moved );
    update( next );
  };

  const setAlt = ( index, alt ) => update( images.map( ( image, position ) => ( position === index ? { ...image, alt } : image ) ) );
  const remove = index => update( images.filter( ( _, position ) => position !== index ) );

  const hasFiles = event => [...( event.dataTransfer?.types || [] )].includes( 'Files' );
  const dropHandlers = {
    onDragOver: event => {
      if ( !hasFiles( event ) ) {return;}
      event.preventDefault();
      setDropping( true );
    },
    onDragLeave: event => {
      if ( !event.currentTarget.contains( event.relatedTarget ) ) {setDropping( false );}
    },
    onDrop: event => {
      if ( !hasFiles( event ) ) {return;}
      event.preventDefault();
      setDropping( false );
      addFiles( event.dataTransfer.files );
    }
  };

  const cardDrag = index => ( {
    draggable: true,
    onDragStart: event => {
      setDragIndex( index );
      event.dataTransfer.effectAllowed = 'move';
    },
    onDragEnter: () => dragIndex !== null && setOverIndex( index ),
    onDragOver: event => {
      if ( dragIndex !== null ) {event.preventDefault();}
    },
    onDrop: event => {
      if ( dragIndex === null ) {return;}
      event.preventDefault();
      move( dragIndex, index );
      setDragIndex( null );
      setOverIndex( null );
    },
    onDragEnd: () => {
      setDragIndex( null );
      setOverIndex( null );
    }
  } );

  return (
    <GalleryRoot data-dropping={ dropping || undefined } { ...dropHandlers }>
      { showLabel && (
        <GroupLabel component="p">
          Images
          <Typography component="span">{ `${images.length} of ${MAX_PROJECT_IMAGES}` }</Typography>
        </GroupLabel>
      ) }
      <Typography component="p" sx={ { color: 'text.secondary', fontSize: '.82rem' } }>
        { `${showLabel ? '' : `${images.length} of ${MAX_PROJECT_IMAGES} · `}PNG, JPG or WebP, up to ${MAX_SIZE_MB} MB each. The first image is the cover; drag a card or use the arrows to reorder.` }
      </Typography>

      <GalleryGrid component="ol" aria-label="Project images">
        { images.map( ( image, index ) => {
          const missingAlt = !image.alt?.trim();
          return (
            <ImageCard
              component="li"
              key={ image.src }
              data-dragging={ dragIndex === index || undefined }
              data-over={ overIndex === index && dragIndex !== index || undefined }
              { ...cardDrag( index ) }
            >
              <Thumb>
                <Box component="img" src={ image.src } alt="" draggable={ false } />
                <ThumbBadge component="span">{ index === 0 ? 'Cover' : index + 1 }</ThumbBadge>
              </Thumb>
              <TextField
                size="small"
                label="Description"
                placeholder="What the image shows"
                value={ image.alt || '' }
                onChange={ event => setAlt( index, event.target.value ) }
                error={ missingAlt }
                helperText={ missingAlt ? 'Needed for screen readers' : ' ' }
                slotProps={ { ...labelAbove, htmlInput: { 'aria-label': `Description of image ${index + 1}`, maxLength: 300 } } }
                fullWidth
              />
              <CardActions>
                <Tooltip title="Move earlier">
                  <Box component="span">
                    <IconButton size="small" aria-label={ `Move image ${index + 1} earlier` } disabled={ index === 0 } onClick={ () => move( index, index - 1 ) }><ArrowBackOutlinedIcon fontSize="small" /></IconButton>
                  </Box>
                </Tooltip>
                <Tooltip title="Move later">
                  <Box component="span">
                    <IconButton size="small" aria-label={ `Move image ${index + 1} later` } disabled={ index === images.length - 1 } onClick={ () => move( index, index + 1 ) }><ArrowForwardOutlinedIcon fontSize="small" /></IconButton>
                  </Box>
                </Tooltip>
                <Tooltip title="Remove">
                  <IconButton size="small" color="error" aria-label={ `Remove image ${index + 1}` } onClick={ () => remove( index ) }><DeleteOutlineOutlinedIcon fontSize="small" /></IconButton>
                </Tooltip>
              </CardActions>
            </ImageCard>
          );
        } ) }

        { pending.map( item => (
          <ImageCard component="li" key={ item.id } data-failed={ item.error ? true : undefined }>
            <Thumb>
              <Box component="img" src={ item.preview } alt="" />
              { !item.error && (
                <ThumbOverlay>
                  <CircularProgress size={ 26 } color="inherit" aria-label={ `Uploading ${item.name}` } />
                </ThumbOverlay>
              ) }
            </Thumb>
            <Typography component="p" sx={ { fontSize: '.8rem', overflowWrap: 'anywhere' } }>{ item.name }</Typography>
            { item.error ? (
              <CardActions>
                <Typography component="p" role="alert" sx={ { color: 'error.main', fontSize: '.8rem' } }>{ item.error }</Typography>
                <IconButton size="small" aria-label={ `Dismiss ${item.name}` } onClick={ () => dismiss( item.id ) }><CloseOutlinedIcon fontSize="small" /></IconButton>
              </CardActions>
            ) : (
              <Typography component="p" sx={ { color: 'text.secondary', fontSize: '.8rem' } }>Uploading…</Typography>
            ) }
          </ImageCard>
        ) ) }

        { room > 0 && (
          <Box component="li" sx={ { display: 'grid' } }>
            <DropZone data-dropzone onClick={ () => inputRef.current?.click() } aria-label={ `Add images, ${room} more allowed` }>
              <AddPhotoAlternateOutlinedIcon />
              <Box component="span" data-strong>Add images</Box>
              <Box component="span">{ `Choose or drop files · ${room} more` }</Box>
            </DropZone>
          </Box>
        ) }
      </GalleryGrid>

      <HiddenInput
        type="file"
        inputRef={ inputRef }
        onChange={ event => {
          addFiles( event.target.files );
          event.target.value = '';
        } }
        inputProps={ { multiple: true, accept: ACCEPTED_TYPES.join( ',' ), tabIndex: -1, 'aria-hidden': true } }
      />
      { notice && <Alert severity="info" variant="outlined" onClose={ () => setNotice( '' ) }>{ notice }</Alert> }
    </GalleryRoot>
  );
}
