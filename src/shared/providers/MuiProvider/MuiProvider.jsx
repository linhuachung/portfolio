'use client';

import usePortfolioTheme from '@/shared/hooks/useTheme';
import { createAppTheme } from '@/shared/theme/createAppTheme';
import CssBaseline from '@mui/material/CssBaseline';
import GlobalStyles from '@mui/material/GlobalStyles';
import { ThemeProvider } from '@mui/material/styles';
import { useMemo } from 'react';

// The theme switch draws its own circular reveal; the default cross-fade would fight it.
const VIEW_TRANSITION = {
  '::view-transition-old(root), ::view-transition-new(root)': { animation: 'none', mixBlendMode: 'normal' }
};

export default function MuiProvider( { children, fontFamily } ) {
  const { theme: colorMode } = usePortfolioTheme();
  const theme = useMemo( () => createAppTheme( colorMode, fontFamily ), [colorMode, fontFamily] );

  return (
    <ThemeProvider theme={ theme }>
      <CssBaseline/>
      <GlobalStyles styles={ VIEW_TRANSITION } />
      { children }
    </ThemeProvider>
  );
}
