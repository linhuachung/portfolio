'use client';

import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import { overviewHeadline, overviewLede } from '../../utils/overview-summary';
import { HeaderActions, HeaderCopy, HeaderDate, HeaderLede, HeaderRoot, HeaderTitle, HeaderUpdated } from './OverviewHeader.styles';

const dayFormatter = new Intl.DateTimeFormat( 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Ho_Chi_Minh' } );
const timeFormatter = new Intl.DateTimeFormat( 'en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' } );

export default function OverviewHeader( { data, rangeDays, onRangeChange, onRefresh, refreshing } ) {
  const generatedAt = data?.meta?.generatedAt ? new Date( data.meta.generatedAt ) : null;
  return (
    <HeaderRoot component="header">
      <HeaderCopy>
        <HeaderDate component="p">{ dayFormatter.format( generatedAt || new Date() ) }</HeaderDate>
        <HeaderTitle component="h1">{ overviewHeadline( { ...data, rangeDays } ) }</HeaderTitle>
        <HeaderLede component="p">{ overviewLede( { ...data, rangeDays } ) }</HeaderLede>
      </HeaderCopy>
      <HeaderActions>
        <Select
          size="small"
          value={ rangeDays }
          onChange={ event => onRangeChange( Number( event.target.value ) ) }
          inputProps={ { 'aria-label': 'Time range' } }
        >
          <MenuItem value={ 7 }>Last 7 days</MenuItem>
          <MenuItem value={ 30 }>Last 30 days</MenuItem>
          <MenuItem value={ 90 }>Last 90 days</MenuItem>
        </Select>
        <IconButton onClick={ onRefresh } disabled={ refreshing } aria-label="Refresh">
          <RefreshOutlinedIcon fontSize="small" />
        </IconButton>
        { generatedAt && (
          <HeaderUpdated component="p">
            Updated
            { ' ' }
            { timeFormatter.format( generatedAt ) }
          </HeaderUpdated>
        ) }
      </HeaderActions>
    </HeaderRoot>
  );
}
