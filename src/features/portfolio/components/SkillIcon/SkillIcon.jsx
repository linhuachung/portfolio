'use client';

import AccessibilityNewOutlinedIcon from '@mui/icons-material/AccessibilityNewOutlined';
import DevicesOutlinedIcon from '@mui/icons-material/DevicesOutlined';
import HubOutlinedIcon from '@mui/icons-material/HubOutlined';
import { findTechnology } from '@/features/catalogs/technologies';
import { brandIcons } from './brand-icons';

const icons = {
  ...brandIcons,
  'Responsive UI': DevicesOutlinedIcon,
  Accessibility: AccessibilityNewOutlinedIcon,
  'REST APIs': HubOutlinedIcon
};

/** Decorative MUI icon for a skill name or any catalog spelling of it; nothing for an unknown skill. */
export default function SkillIcon( { name, ...props } ) {
  const Icon = icons[name] || icons[findTechnology( name )?.icon];
  return Icon ? <Icon aria-hidden="true" focusable="false" fontSize="inherit" { ...props }/> : null;
}
