import { CITIES_BY_COUNTRY, COUNTRIES } from '../../../shared/constants/address-data.js';

// Stored profile values are form codes ("ho-chi-minh", "+84|0849…", S3 URLs);
// these turn them into what a person expects to read.

const labelFor = ( options, value ) => options?.find( option => option.value === value )?.label;

/** "Ho Chi Minh City, Vietnam" from the stored city and country codes. */
export function formatLocation( profile = {} ) {
  const country = labelFor( COUNTRIES, profile.addressCountry ) || profile.addressCountry;
  const city = labelFor( CITIES_BY_COUNTRY[profile.addressCountry], profile.addressCity ) || profile.addressCity;
  return [city, country].filter( value => typeof value === 'string' && value.trim() ).join( ', ' );
}

/** "+84 0849966277" from the stored "+84|0849966277". */
export const formatPhone = phone => ( typeof phone === 'string' ? phone.replace( '|', ' ' ).trim() : '' );

/** "CV_LinHuaChung_SoftwareEngineer.pdf" from an upload URL with a timestamp prefix. */
export function fileNameFromUrl( url ) {
  if ( typeof url !== 'string' || !url.trim() ) {return '';}
  const last = decodeURIComponent( url.split( '?' )[0].split( '/' ).pop() || '' );
  return last.replace( /^CV_\d+_/, '' );
}
