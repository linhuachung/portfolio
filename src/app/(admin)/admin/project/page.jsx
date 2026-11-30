import { redirect } from 'next/navigation';

// Roles and projects are edited together on the Work page now.
export default function Page() {
  redirect( '/admin/work' );
}
