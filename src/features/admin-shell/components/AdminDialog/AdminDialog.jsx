'use client';

import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { DialogBody, DialogFooter, DialogHead, DialogHeadText } from './AdminDialog.styles';

const WIDTHS = { sm: 460, md: 760, lg: 1080 };

/**
 * The one dialog frame of the admin: a header with title, subtitle and close, a body
 * that scrolls on its own, and a footer that stays in view. Full screen on phones.
 * Rendered inside the admin shell so it uses the admin's fonts and colours.
 */
export default function AdminDialog( { open, onClose, title, subtitle, size = 'md', busy = false, footer, children, labelId = 'admin-dialog-title', role } ) {
  const compact = useMediaQuery( '(max-width: 680px)' );
  return (
    <Dialog
      open={ open }
      onClose={ busy ? undefined : onClose }
      disablePortal
      fullScreen={ compact }
      maxWidth={ false }
      aria-labelledby={ labelId }
      role={ role }
      slotProps={ { paper: { sx: {
        width: compact ? '100%' : `min(${WIDTHS[size]}px, calc(100vw - 48px))`,
        maxHeight: compact ? '100dvh' : 'min(880px, calc(100dvh - 48px))',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        borderRadius: compact ? 0 : 2.5,
        bgcolor: 'background.default',
        backgroundImage: 'none',
        boxShadow: '0 24px 64px rgba(0, 0, 0, .28)'
      } } } }
    >
      <DialogHead>
        <DialogHeadText>
          <Typography component="h2" id={ labelId }>{ title }</Typography>
          { subtitle && <Typography component="p">{ subtitle }</Typography> }
        </DialogHeadText>
        <IconButton onClick={ onClose } disabled={ busy } aria-label="Close" sx={ { mt: -.5, mr: -1 } }>
          <CloseOutlinedIcon />
        </IconButton>
      </DialogHead>
      <DialogBody>{ children }</DialogBody>
      { footer && <DialogFooter>{ footer }</DialogFooter> }
    </Dialog>
  );
}
