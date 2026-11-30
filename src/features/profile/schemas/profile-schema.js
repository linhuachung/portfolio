import * as Yup from 'yup';

// Only what the form shows is checked. Older fields stored on the record (bio, phone, address,
// links) are no longer edited here; they pass through unchanged.
export const validationEditProfileSchema = Yup.object().shape( {
  email: Yup.string().trim().email( 'Invalid email' ).required( 'Email is required' ),
  name: Yup.string().trim().required( 'Name is required' ),
  avatar: Yup.string(),
  cvPath: Yup.string()
} );
