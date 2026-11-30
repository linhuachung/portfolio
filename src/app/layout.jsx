import { ToastHost } from '@/shared/components/Toast';
import MuiProvider from '@/shared/providers/MuiProvider';
import ThemeProvider from '@/shared/providers/ThemeProvider';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';
import { JetBrains_Mono } from 'next/font/google';
import { cookies } from 'next/headers';
import { THEME_COOKIE, isThemeName } from '@/shared/constants/theme';

const jetbrainsMono = JetBrains_Mono( {
  subsets: ['latin'],
  weight: ['100', '200', '300', '400', '500', '600', '700', '800'],
  variable: '--font-jetbrainsMono'
} );

// eslint-disable-next-line react-refresh/only-export-components
export const metadata = {
  title: {
    default: 'Lin Hua Chung — Frontend Engineer',
    template: '%s — Lin Hua Chung'
  },
  description: 'Frontend Engineer focused on complex forms, API-driven workflows, and product interfaces for banking and commerce.',
  icons: {
    icon: '/favicon.ico'
  }
};

export default async function RootLayout( { children } ) {
  // The saved theme (cookie) is rendered by the server, so a reload never flashes the light theme.
  const saved = ( await cookies() ).get( THEME_COOKIE )?.value;
  const initialTheme = isThemeName( saved ) ? saved : 'light';
  return (
    <html lang="en" style={ { colorScheme: initialTheme } } suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={ {
            __html: `
              (function() {
                // Only for a choice saved before the theme cookie existed; light by default, as in ThemeProvider.
                let storedTheme = null;
                try { storedTheme = localStorage.getItem('theme'); } catch (error) {}
                if (!['light', 'dark'].includes(storedTheme)) { return; }
                const theme = storedTheme;
                document.documentElement.style.colorScheme = theme;
                if (theme === 'dark') {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
              })();
            `
          } }
        />
      </head>
      <body>
        <ThemeProvider initialTheme={ initialTheme }>
          <AppRouterCacheProvider>
            <MuiProvider fontFamily={ jetbrainsMono.style.fontFamily }>
              { children }
              <ToastHost/>
            </MuiProvider>
          </AppRouterCacheProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
