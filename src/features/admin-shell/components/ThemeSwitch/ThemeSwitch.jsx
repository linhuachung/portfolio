'use client';

import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import Box from '@mui/material/Box';
import { Knob, SwitchRow, Track } from './ThemeSwitch.styles';

/** Day / night switch. The label names the mode in use; a click flips it. */
export default function ThemeSwitch( { dark, onToggle } ) {
  const current = dark ? 'Dark mode' : 'Light mode';
  return (
    <SwitchRow data-mode={ dark ? 'dark' : 'light' } aria-label={ `${current}, switch to ${dark ? 'light' : 'dark'}` } onClick={ onToggle }>
      <Box component="span">{ current }</Box>
      <Track component="span" aria-hidden="true">
        <Knob component="span" data-knob />
        <LightModeOutlinedIcon data-icon="day" />
        <DarkModeOutlinedIcon data-icon="night" />
      </Track>
    </SwitchRow>
  );
}
