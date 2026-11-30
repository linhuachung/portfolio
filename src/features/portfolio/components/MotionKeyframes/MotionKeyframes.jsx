'use client';

import GlobalStyles from '@mui/material/GlobalStyles';
import { MOTION_KEYFRAMES } from '../../styles/motion';

/** The public site's keyframes, declared once. A constant: a theme switch never re-inserts them. */
export default function MotionKeyframes() {
  return <GlobalStyles styles={ MOTION_KEYFRAMES }/>;
}
