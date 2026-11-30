'use client';

import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Pagination from '@mui/material/Pagination';
import Select from '@mui/material/Select';
import Skeleton from '@mui/material/Skeleton';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import axiosInstance from '@/shared/api/http-client';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import ContactDetailModal from '../ContactDetailModal';
import { SERVICE_LABELS } from '@/features/contact/constants/services';
import {
  EmptyInbox,
  InboxCount,
  InboxFooter,
  InboxList,
  InboxMeta,
  InboxRow,
  InboxToolbar,
  MessagePreview,
  Sender,
  TabCount,
  TabLabel
} from './Inbox.styles';

// Views in the order the owner works through them; "To answer" is the default.
const VIEWS = [
  ['needs-reply', 'To answer'],
  ['all', 'All'],
  ['pending', 'Not opened'],
  ['replied', 'Answered'],
  ['archived', 'Archived'],
  ['tests', 'Tests']
];
const DEFAULT_VIEW = 'needs-reply';
const STATUS_LABELS = { pending: 'Not opened', read: 'Opened', replied: 'Answered', archived: 'Archived' };
const DAY_MS = 24 * 60 * 60 * 1000;
const dateFormatter = new Intl.DateTimeFormat( 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' } );

const waitingLabel = createdAt => {
  const days = Math.floor( ( Date.now() - new Date( createdAt ) ) / DAY_MS );
  return days < 1 ? 'today' : days === 1 ? '1 day' : `${days} days`;
};

export default function InboxClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const status = VIEWS.some( ( [value] ) => value === searchParams.get( 'status' ) ) ? searchParams.get( 'status' ) : DEFAULT_VIEW;
  const sort = searchParams.get( 'sort' ) === 'oldest' ? 'oldest' : 'newest';
  const page = Math.max( 1, Number.parseInt( searchParams.get( 'page' ) || '1', 10 ) || 1 );
  const query = searchParams.get( 'q' ) || '';
  const [draftQuery, setDraftQuery] = useState( query );
  const [payload, setPayload] = useState( null );
  const [loading, setLoading] = useState( true );
  const [error, setError] = useState( '' );
  const selectedContactId = /^[a-f\d]{24}$/i.test( searchParams.get( 'message' ) || '' )
    ? searchParams.get( 'message' )
    : null;

  const requestQuery = useMemo( () => {
    const params = new URLSearchParams( { status, sort, page: String( page ), limit: '15' } );
    if ( query ) {params.set( 'q', query );}
    return params.toString();
  }, [page, query, sort, status] );

  const updateQuery = useCallback( ( updates, navigation = 'replace' ) => {
    const next = new URLSearchParams( searchParams.toString() );
    Object.entries( updates ).forEach( ( [key, value] ) => {
      if ( value === undefined || value === null || value === '' || value === DEFAULT_VIEW && key === 'status' ) {next.delete( key );}
      else {next.set( key, String( value ));}
    } );
    router[navigation]( `${pathname}${next.size ? `?${next.toString()}` : ''}`, { scroll: false } );
  }, [pathname, router, searchParams] );

  const loadContacts = useCallback( async () => {
    setLoading( true );
    setError( '' );
    try {
      const response = await axiosInstance.get( `/api/admin/contact?${requestQuery}` );
      setPayload( response.data );
    } catch ( requestError ) {
      setError( requestError.response?.data?.message || 'Unable to load contact messages.' );
    } finally {
      setLoading( false );
    }
  }, [requestQuery] );

  useEffect( () => { loadContacts(); }, [loadContacts] );
  useEffect( () => { setDraftQuery( query ); }, [query] );
  // A page past the end (an old link, a search with fewer results) moves to the last real page.
  const lastPage = payload?.pagination?.pages || 1;
  useEffect( () => {
    if ( payload && page > lastPage ) {updateQuery( { page: lastPage > 1 ? lastPage : null } );}
  }, [payload, page, lastPage, updateQuery] );

  const submitSearch = event => {
    event.preventDefault();
    updateQuery( { q: draftQuery.trim(), page: 1, message: null } );
  };

  const openMessage = contactId => updateQuery( { message: contactId }, 'push' );
  const closeMessage = () => updateQuery( { message: null }, 'push' );
  const notifyInboxChanged = useCallback( () => {
    loadContacts();
    window.dispatchEvent( new Event( 'portfolio:inbox-updated' ) );
  }, [loadContacts] );

  return (
    <>
      <InboxToolbar component="form" onSubmit={ submitSearch }>
        <TextField
          size="small"
          label="Search messages"
          value={ draftQuery }
          onChange={ event => setDraftQuery( event.target.value ) }
          placeholder="Name, email, company or words in the message"
          slotProps={ { input: { startAdornment: <InputAdornment position="start"><SearchOutlinedIcon fontSize="small" aria-hidden="true" /></InputAdornment> } } }
        />
        <Select size="small" value={ sort } onChange={ event => updateQuery( { sort: event.target.value, page: 1, message: null } ) } inputProps={ { 'aria-label': 'Contact sort order' } }>
          <MenuItem value="newest">Newest first</MenuItem>
          <MenuItem value="oldest">Oldest first</MenuItem>
        </Select>
        <Button type="submit" sx={ { display: { md: 'none' } } }>Search</Button>
      </InboxToolbar>

      <Tabs
        value={ status }
        onChange={ ( _, value ) => updateQuery( { status: value, page: 1, message: null } ) }
        variant="scrollable"
        allowScrollButtonsMobile
        aria-label="Message views"
        sx={ {
          borderBottom: 1,
          borderColor: 'divider',
          minHeight: 44,
          '& .MuiTabs-indicator': { height: 2, bgcolor: 'text.primary' },
          '& .MuiTab-root': { minWidth: 0, minHeight: 44, px: 0, mr: 3.5, textTransform: 'none', fontSize: '.95rem', color: 'text.secondary' },
          '& .MuiTab-root.Mui-selected': { color: 'text.primary', fontWeight: 600 }
        } }
      >
        { VIEWS.map( ( [value, label] ) => {
          // Unknown (load failed) is not zero: show a dash and leave the count out of the name.
          const known = Boolean( payload?.counts );
          const count = payload?.counts?.[value] || 0;
          const tone = value === 'needs-reply' && count > 0 ? 'alert' : status === value ? 'selected' : count ? 'normal' : 'empty';
          return (
            <Tab
              key={ value }
              value={ value }
              aria-label={ known ? `${label}, ${count}` : label }
              label={ (
                <TabLabel component="span">
                  { label }
                  <TabCount component="span" data-tone={ known ? tone : 'empty' } aria-hidden={ known ? undefined : 'true' }>{ known ? count : '—' }</TabCount>
                </TabLabel>
              ) }
            />
          );
        } ) }
      </Tabs>

      { error && <Alert severity="error" action={ <Button color="inherit" size="small" onClick={ loadContacts }>Retry</Button> }>{ error }</Alert> }

      { loading ? (
        <Box aria-label="Loading contact messages" sx={ { display: 'grid', gap: 1 } }>
          { Array.from( { length: 5 } ).map( ( _, index ) => <Skeleton key={ index } variant="rounded" height={ 86 } /> ) }
        </Box>
      ) : error ? null : payload?.items?.length ? (
        <InboxList aria-label="Contact messages">
          { payload.items.map( contact => (
            <InboxRow
              key={ contact.id }
              onClick={ () => openMessage( contact.id ) }
              $unread={ contact.status === 'pending' || contact.status === 'read' && !contact.replyCount }
              $selected={ selectedContactId === contact.id }
              aria-pressed={ selectedContactId === contact.id }
            >
              <Sender>
                <Typography component="p">{ contact.name }</Typography>
                <Typography component="p">{ contact.email }</Typography>
              </Sender>
              <MessagePreview>
                <Typography component="p">{ SERVICE_LABELS[contact.service] || 'General message' }</Typography>
                <Typography component="p">{ contact.message }</Typography>
              </MessagePreview>
              <InboxMeta>
                { status === 'needs-reply' ? (
                  <Typography component="p" data-late>
                    Waiting
                    { ' ' }
                    { waitingLabel( contact.createdAt ) }
                  </Typography>
                ) : (
                  <Typography component="p" data-status={ contact.status }>{ STATUS_LABELS[contact.status] || contact.status }</Typography>
                ) }
                <Typography component="p">
                  { dateFormatter.format( new Date( contact.createdAt ) ) }
                  { contact.replyCount > 0 && ` · ${contact.replyCount} ${contact.replyCount === 1 ? 'reply' : 'replies'}` }
                </Typography>
              </InboxMeta>
            </InboxRow>
          ) ) }
        </InboxList>
      ) : (
        <EmptyInbox>
          <Box>
            <Typography component="h2" sx={ { mb: 1, fontSize: '1.05rem', fontWeight: 600 } }>{ status === 'needs-reply' && !query ? 'Nothing to answer' : 'No messages here' }</Typography>
            <Typography component="p" sx={ { color: 'text.secondary', fontSize: '.9rem' } }>{ status === 'needs-reply' && !query ? 'Every message has a reply. New ones show up here first.' : 'Try another word or another view.' }</Typography>
          </Box>
        </EmptyInbox>
      ) }

      { payload && (
        <InboxFooter>
          <InboxCount component="p">
            { payload?.pagination?.total || 0 }
            { ' ' }
            { payload?.pagination?.total === 1 ? 'message' : 'messages' }
            { ' ' }
            · Page
            { ' ' }
            { payload?.pagination?.page || 1 }
            { ' ' }
            of
            { ' ' }
            { payload?.pagination?.pages || 1 }
          </InboxCount>
          { ( payload?.pagination?.pages || 1 ) > 1 && <Pagination page={ payload?.pagination?.page || 1 } count={ payload?.pagination?.pages || 1 } onChange={ ( _, nextPage ) => updateQuery( { page: nextPage, message: null } ) } size="small" color="primary" /> }
        </InboxFooter>
      ) }

      { selectedContactId && (
        <ContactDetailModal
          contactId={ selectedContactId }
          open
          onOpenChange={ open => { if ( !open ) {closeMessage();} } }
          onStatusUpdate={ notifyInboxChanged }
        />
      ) }
    </>
  );
}
