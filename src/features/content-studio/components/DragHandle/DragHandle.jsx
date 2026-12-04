'use client';

import DragIndicatorOutlinedIcon from '@mui/icons-material/DragIndicatorOutlined';
import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';

/**
 * The grip beside an entry's arrows: hold it and drag to put the entry somewhere else.
 * A pointer-only shortcut, hidden from screen readers; the arrow buttons stay the keyboard way.
 */
export default function DragHandle( props ) {
  return (
    <Tooltip title="Drag to reorder">
      <Box
        component="span"
        aria-hidden="true"
        data-drag-handle
        { ...props }
        sx={ {
          width: 30,
          height: 30,
          display: 'inline-grid',
          flex: '0 0 auto',
          placeItems: 'center',
          borderRadius: 1,
          color: 'text.secondary',
          cursor: 'grab',
          touchAction: 'none',
          '&:hover': { color: 'text.primary', bgcolor: 'action.hover' },
          '&:active': { cursor: 'grabbing' }
        } }
      >
        <DragIndicatorOutlinedIcon fontSize="small" />
      </Box>
    </Tooltip>
  );
}
