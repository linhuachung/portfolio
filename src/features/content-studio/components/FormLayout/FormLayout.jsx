'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { GroupLabel } from '../ShapeField/ShapeField.styles';

export { FieldGrid as FormGrid } from '../ShapeField/ShapeField.styles';

/** A titled group of fields in an admin form. */
export function FormSection( { title, hint, children } ) {
  return (
    <Box component="section" sx={ { display: 'grid', gap: 1.5 } }>
      <Box>
        <GroupLabel component="h3" sx={ { m: 0 } }>{ title }</GroupLabel>
        { hint && <Typography component="p" sx={ { mt: .75, color: 'text.secondary', fontSize: '.82rem' } }>{ hint }</Typography> }
      </Box>
      { children }
    </Box>
  );
}
