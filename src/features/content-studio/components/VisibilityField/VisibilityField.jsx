'use client';

import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';

/**
 * "Show on the public site" for a record kept as `hidden: true` when unticked. Records without
 * the field are shown, so nothing saved before this field existed disappears. A hidden record
 * stays in the admin, ready to show again. `blockedBy` names what hides it anyway (its company).
 */
export default function VisibilityField( { hidden, onChange, shownHint, hiddenHint, blockedBy } ) {
  return (
    <Box sx={ { display: 'grid', gap: .25 } }>
      <FormControlLabel
        control={ <Checkbox checked={ !hidden } onChange={ event => onChange( !event.target.checked ) } /> }
        label="Show on the public site"
        sx={ { mr: 0, '& .MuiFormControlLabel-label': { fontWeight: 600, fontSize: '.92rem' } } }
      />
      <FormHelperText sx={ { m: 0, pl: 4 } }>
        { hidden ? hiddenHint : blockedBy ? `Hidden anyway while ${blockedBy} is hidden.` : shownHint }
      </FormHelperText>
    </Box>
  );
}
