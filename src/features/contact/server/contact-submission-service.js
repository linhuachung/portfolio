import prismadb from '@/server/db';
import { HttpError } from '@/server/http';
import STATUS_CODES from '@/shared/constants/status';
import { prepareContactData } from './contact-data';
import { sendContactEmail } from './contact-email';
import { logger } from '@/server/observability';

/**
 * Stores a validated contact message and emails the owner. A failed email does
 * not fail the submission: the message is saved and `emailSent` is false.
 * Messages sent from the owner's own browser (`internal`) are stored as tests.
 * @returns {Promise<{ id: string, emailSent: boolean }>}
 */
export async function submitContact( payload, { internal = false } = {} ) {
  const owner = await prismadb.user.findFirst( { select: { id: true, email: true } } );
  if ( !owner ) {throw new HttpError( STATUS_CODES.NOT_FOUND, 'Contact recipient is unavailable' );}

  const contact = await prismadb.contact.create( { data: { ...prepareContactData( payload, owner.id ), isTest: internal } } );
  const recipientEmail = process.env.CONTACT_RECIPIENT_EMAIL || owner.email;
  if ( !recipientEmail ) {return { id: contact.id, emailSent: false };}

  try {
    await sendContactEmail( payload, recipientEmail, contact.id );
    logger.info( 'contact_received', { contactId: contact.id, emailSent: true } );
    return { id: contact.id, emailSent: true };
  } catch ( error ) {
    logger.error( 'contact_notification_failed', { contactId: contact.id, error } );
    return { id: contact.id, emailSent: false };
  }
}
