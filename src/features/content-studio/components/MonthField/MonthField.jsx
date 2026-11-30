'use client';

import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import dayjs from 'dayjs';

// Inside the admin dialog the picker stays in the dialog's tree, so the admin fonts and theme apply.
const inDialog = { disablePortal: true };

const toDay = ( value, yearOnly ) => {
  if ( value === null || value === undefined || value === '' ) {return null;}
  const day = dayjs( yearOnly ? `${value}-01-01` : `${value}-01` );
  return day.isValid() ? day : null;
};

/**
 * A month (or year) picker that reads and writes the plain strings stored in content:
 * "YYYY-MM", or a year number with `yearOnly`. Clearing it writes null. `min`/`max` take the
 * same format and limit what can be picked.
 */
export default function MonthField( { label, value, onChange, min, max, yearOnly = false, disabled = false, required = false, error, helperText, id } ) {
  const handleChange = day => {
    // Cleared on purpose: the field is empty.
    if ( day === null ) {
      onChange( null );
      return;
    }
    // Half-typed ("2", "Ma") or out of range: keep the stored value until a real month is typed.
    if ( !day.isValid() || day.year() < 1950 || day.year() > new Date().getFullYear() + 10 ) {return;}
    onChange( yearOnly ? day.year() : day.format( 'YYYY-MM' ) );
  };

  return (
    <LocalizationProvider dateAdapter={ AdapterDayjs }>
      <DatePicker
        label={ label }
        value={ toDay( value, yearOnly ) }
        onChange={ handleChange }
        views={ yearOnly ? ['year'] : ['year', 'month'] }
        openTo={ yearOnly ? 'year' : 'month' }
        format={ yearOnly ? 'YYYY' : 'MMM YYYY' }
        minDate={ toDay( min, yearOnly ) || undefined }
        maxDate={ toDay( max, yearOnly ) || dayjs().endOf( 'year' ) }
        disabled={ disabled }
        slotProps={ {
          popper: inDialog,
          dialog: inDialog,
          field: { clearable: !required },
          textField: { id, fullWidth: true, required, error: Boolean( error ), helperText: error || helperText, slotProps: { inputLabel: { shrink: true } } }
        } }
      />
    </LocalizationProvider>
  );
}
