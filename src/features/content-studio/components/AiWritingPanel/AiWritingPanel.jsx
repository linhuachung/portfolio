'use client';

import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import CircularProgress from '@mui/material/CircularProgress';
import FormControlLabel from '@mui/material/FormControlLabel';
import Link from '@mui/material/Link';
import Radio from '@mui/material/Radio';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';
import { inkButtonSx } from '@/features/admin-shell/styles/Admin.styles';
import axiosInstance from '@/shared/api/http-client';
import { wordDiff } from '../../utils/word-diff';
import { DiffText, OptionCard, PanelRoot } from './AiWritingPanel.styles';

const LABELS = { summary: 'Summary', contributions: 'Contributions' };
const asText = value => ( Array.isArray( value ) ? value.join( '\n' ) : value || '' );

/** One field's suggestions: pick an option, confirm anything flagged, then use it. */
function Suggestions( { field, mode, options, current, onUse, onDiscard, onRetry, busy } ) {
  const [choice, setChoice] = useState( 0 );
  const [confirmed, setConfirmed] = useState( {} );
  const option = options[choice];
  const flags = option?.flags || [];
  const allConfirmed = flags.every( item => confirmed[`${choice}:${item.token}`] );

  return (
    <OptionCard role="group" aria-label={ `${LABELS[field]} suggestions` }>
      <Typography component="p" data-title>{ `${LABELS[field]} · AI draft, not saved` }</Typography>
      { options.map( ( item, index ) => (
        <Box key={ index } data-option data-selected={ index === choice || undefined }>
          { options.length > 1 && <Radio size="small" checked={ index === choice } onChange={ () => setChoice( index ) } slotProps={ { input: { 'aria-label': `Option ${index + 1}` } } } /> }
          { mode === 'polish' ? (
            <DiffText aria-label={ `Rewrite: ${asText( item.text )}` }>
              { wordDiff( asText( current ), asText( item.text ) ).map( ( part, position ) => (
                <Box component={ part.type === 'removed' ? 'del' : part.type === 'added' ? 'ins' : 'span' } key={ position }>{ `${part.text} ` }</Box>
              ) ) }
            </DiffText>
          ) : (
            <Box data-text>{ Array.isArray( item.text ) ? item.text.map( line => <Box component="p" key={ line }>{ line }</Box> ) : item.text }</Box>
          ) }
        </Box>
      ) ) }
      { flags.length > 0 && (
        <Box data-flags>
          <Typography component="p">Not from your notes. Tick each one that is true, or edit it after using.</Typography>
          { flags.map( item => (
            <FormControlLabel
              key={ item.token }
              control={ <Checkbox size="small" checked={ Boolean( confirmed[`${choice}:${item.token}`] ) } onChange={ event => setConfirmed( current => ( { ...current, [`${choice}:${item.token}`]: event.target.checked } ) ) } /> }
              label={ `“${item.token}”: ${item.reason} This is true.` }
            />
          ) ) }
        </Box>
      ) }
      <Box data-actions>
        <Button size="small" variant="contained" disableElevation disabled={ !allConfirmed } onClick={ () => onUse( option.text ) } sx={ inkButtonSx }>Use this</Button>
        <Button size="small" color="inherit" onClick={ () => onUse( option.text, { edit: true } ) }>Edit first</Button>
        <Button size="small" color="inherit" onClick={ onRetry } disabled={ busy }>Try again</Button>
        <Button size="small" color="inherit" onClick={ onDiscard }>Discard</Button>
      </Box>
    </OptionCard>
  );
}

/**
 * AI writing help for a role or project: the owner's notes (never stored) and the form's facts go
 * to the configured provider; drafts come back as options to review. Nothing reaches a field until
 * "Use this"; anything not found in the notes or the form must be confirmed first.
 */
export default function AiWritingPanel( { kind, record, onApply } ) {
  const [provider, setProvider] = useState( null );
  const [notes, setNotes] = useState( '' );
  const [busy, setBusy] = useState( '' );
  const [error, setError] = useState( '' );
  const [result, setResult] = useState( null );
  const [undo, setUndo] = useState( null );
  const [showSent, setShowSent] = useState( false );
  const has = { summary: Boolean( record.summary?.trim() ), contributions: ( record.contributions || [] ).some( line => line?.trim() ) };

  useEffect( () => {
    axiosInstance.get( '/api/admin/ai-provider' ).then( response => setProvider( response?.data || { configured: false } ) ).catch( () => setProvider( { configured: false } ) );
  }, [] );

  const facts = kind === 'role'
    ? { company: record.company, role: record.role, stack: record.stack }
    : { title: record.title, role: record.role, employer: record.employer, domain: record.domain, market: record.market, client: record.client, technologies: record.technologies };
  const payload = ( field, mode ) => ( { kind, field, mode, notes, record: { ...facts, summary: record.summary, contributions: record.contributions } } );

  const ask = async ( field, mode ) => {
    setBusy( `${field}:${mode}` );
    setError( '' );
    try {
      const response = await axiosInstance.post( '/api/admin/content/ai-draft', payload( field, mode ), { timeout: 45000 } );
      setResult( { ...response.data, field, mode } );
    } catch ( requestError ) {
      setError( requestError?.response?.data?.message || 'The AI could not write a draft. Your notes are still here; try again.' );
    } finally {
      setBusy( '' );
    }
  };

  const use = ( field, value ) => {
    setUndo( { field, value: field === 'summary' ? record.summary : record.contributions } );
    onApply( field, field === 'contributions' ? value : String( value ) );
    setResult( current => {
      const next = { ...current, [field]: [] };
      return next.summary?.length || next.contributions?.length ? next : null;
    } );
  };

  const off = provider && !provider.configured;
  const action = field => ( has[field] ? 'polish' : 'draft' );
  const buttonLabel = field => `${has[field] ? 'Polish' : 'Draft'} ${field === 'summary' ? 'summary' : 'contributions'}`;

  return (
    <PanelRoot aria-label="Write with AI">
      <Box data-head>
        <AutoAwesomeOutlinedIcon fontSize="small" aria-hidden="true" />
        <Typography component="h4">Write with AI</Typography>
      </Box>
      <TextField
        label="Your notes"
        placeholder="What it is and what you did, in your own words. Vietnamese is fine."
        value={ notes }
        onChange={ event => setNotes( event.target.value.slice( 0, 2000 ) ) }
        multiline
        minRows={ 2 }
        fullWidth
        disabled={ off }
        helperText="Not saved anywhere. Only these notes and this form's fields are sent."
        slotProps={ { inputLabel: { shrink: true } } }
      />
      <Box data-buttons>
        { ['summary', 'contributions'].map( field => (
          <Button key={ field } size="small" variant="outlined" color="inherit" disabled={ off || Boolean( busy ) } onClick={ () => ask( field, action( field ) ) } startIcon={ busy === `${field}:${action( field )}` ? <CircularProgress size={ 14 } color="inherit" /> : undefined }>
            { buttonLabel( field ) }
          </Button>
        ) ) }
        { !has.summary && !has.contributions && (
          <Button size="small" variant="outlined" color="inherit" disabled={ off || Boolean( busy ) } onClick={ () => ask( 'both', 'draft' ) } startIcon={ busy === 'both:draft' ? <CircularProgress size={ 14 } color="inherit" /> : undefined }>
            Draft both
          </Button>
        ) }
      </Box>
      <Typography component="p" data-disclosure aria-live="polite">
        { off
          ? 'AI writing is off: no AI key is set on the server. You can still write by hand.'
          : busy ? 'Writing…' : !provider ? 'Checking which AI is set up… ' : `Sent to ${provider.label}${provider.model ? ` (${provider.model})` : ''} · free tiers may keep text · ` }
        { !off && !busy && <Link component="button" type="button" onClick={ () => setShowSent( value => !value ) }>{ showSent ? 'Hide what is sent' : 'Show what is sent' }</Link> }
      </Typography>
      { showSent && !off && <Box component="pre" data-sent>{ JSON.stringify( payload( 'both', 'draft' ), null, 2 ) }</Box> }
      { error && <Alert severity="error" variant="outlined">{ error }</Alert> }
      { result && ['summary', 'contributions'].map( field => ( result[field]?.length ? (
        <Suggestions
          key={ `${field}-${result.mode}-${result[field].length}` }
          field={ field }
          mode={ result.mode }
          options={ result[field] }
          current={ field === 'summary' ? record.summary : record.contributions }
          busy={ Boolean( busy ) }
          onUse={ value => use( field, value ) }
          onRetry={ () => ask( result.field, result.mode ) }
          onDiscard={ () => setResult( current => ( { ...current, [field]: [] } ) ) }
        />
      ) : null ) ) }
      { undo && (
        <Typography component="p" data-disclosure>
          { `${LABELS[undo.field]} replaced with the AI text. ` }
          <Link component="button" type="button" onClick={ () => { onApply( undo.field, undo.value ); setUndo( null ); } }>Undo</Link>
        </Typography>
      ) }
    </PanelRoot>
  );
}
