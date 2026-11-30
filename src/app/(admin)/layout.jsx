// Admin pages carry their own tab title and are never indexed.
// eslint-disable-next-line react-refresh/only-export-components
export const metadata = {
  title: { default: 'Admin', template: '%s — Admin' },
  robots: { index: false, follow: false }
};

export default function AdminGroupLayout( { children } ) {
  return children;
}
