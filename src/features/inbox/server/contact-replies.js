import prismadb from '@/server/db';
import { EMAIL_DEFAULTS, isValidEmailFormat } from '@/server/email';
import { HttpError } from '@/server/http';
import STATUS_CODES from '@/shared/constants/status';
import { sendReplyEmail } from './reply-email';
import { logger } from '@/server/observability';

const OBJECT_ID = /^[a-f\d]{24}$/i;
export const REPLY_MAX_LENGTH = 5000;

/** A malformed id names no record: 404, not a database error. */
export function requireRecordId( id, what = 'Contact' ) {
  if ( typeof id !== 'string' || !OBJECT_ID.test( id ) ) {throw new HttpError( STATUS_CODES.NOT_FOUND, `${what} not found` );}
}

export const REPLY_SELECT = {
  id: true,
  message: true,
  emailSent: true,
  sentAt: true,
  // Set by the tracking pixel when the recipient's mail app loads images; approximate.
  openedAt: true,
  createdAt: true,
  updatedAt: true
};

const NO_DELIVERY = { emailSent: false, emailError: null };

const findContactForReply = ( contactId ) => prismadb.contact.findUnique( {
  where: { id: contactId },
  select: { id: true, firstname: true, lastname: true, name: true, email: true, message: true }
} );

async function requireContact( contactId ) {
  requireRecordId( contactId );
  const contact = await findContactForReply( contactId );
  if ( !contact ) {throw new HttpError( STATUS_CODES.NOT_FOUND, 'Contact not found' );}
  return contact;
}

async function requireOwnReply( contactId, replyId ) {
  requireRecordId( contactId );
  requireRecordId( replyId, 'Reply' );
  const reply = await prismadb.contactReply.findUnique( { where: { id: replyId }, select: { contactId: true } } );
  if ( reply?.contactId !== contactId ) {throw new HttpError( STATUS_CODES.NOT_FOUND, 'Reply not found' );}
}

// The portfolio owner who signs reply emails.
const findReplySender = () => prismadb.user.findFirst( { select: { email: true, name: true } } );

const canEmailContact = ( contact ) => Boolean( contact.email ) && isValidEmailFormat( contact.email );

const findReply = ( replyId ) => prismadb.contactReply.findUnique( { where: { id: replyId }, select: REPLY_SELECT } );

/**
 * Bookkeeping after an email has gone out. A database error here must not reach the admin as a
 * failure: the person already has the email, and a "failed" reply invites a second send. It is
 * logged with the ids so the record can be put right, and `fallback` is returned instead.
 */
async function afterSent( task, fields, fallback = null ) {
  try {
    return await task();
  } catch ( error ) {
    logger.error( 'reply_record_failed', { ...fields, emailSent: true, error } );
    return fallback;
  }
}

/** Validates `{ message, sendEmail }` from a request body. */
function parseReplyBody( body, { sendEmailByDefault } ) {
  const message = typeof body?.message === 'string' ? body.message.trim() : '';
  if ( !message ) {throw new HttpError( STATUS_CODES.BAD_REQUEST, 'Reply message is required' );}
  if ( message.length > REPLY_MAX_LENGTH ) {throw new HttpError( STATUS_CODES.BAD_REQUEST, `Keep the reply under ${REPLY_MAX_LENGTH} characters` );}
  return { message, sendEmail: body.sendEmail ?? sendEmailByDefault };
}

/**
 * Emails `replyId` to the contact with the earlier replies as history and records
 * the delivery. Failures are reported, not thrown, because the reply is saved.
 */
async function deliverReply( { contact, replyId, message, sender } ) {
  if ( !canEmailContact( contact ) ) {return { emailSent: false, emailError: 'Invalid contact email' };}
  if ( !sender ) {return { emailSent: false, emailError: 'Portfolio owner is not configured' };}
  if ( !process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL ) {
    return { emailSent: false, emailError: 'Email is not set up on this server: add RESEND_API_KEY and RESEND_FROM_EMAIL.' };
  }

  const previousReplies = await prismadb.contactReply.findMany( {
    where: { contactId: contact.id, id: { not: replyId } },
    orderBy: { createdAt: 'asc' },
    select: { id: true, message: true, createdAt: true }
  } );

  try {
    await sendReplyEmail( {
      contactId: contact.id,
      replyId,
      recipientEmail: contact.email,
      recipientName: contact.name || `${contact.firstname || ''} ${contact.lastname || ''}`.trim(),
      replyMessage: message,
      originalMessage: contact.message,
      previousReplies,
      adminName: sender.name || EMAIL_DEFAULTS.ADMIN_NAME,
      adminEmail: sender.email
    } );
  } catch ( error ) {
    logger.error( 'reply_email_failed', { contactId: contact.id, replyId, error } );
    return { emailSent: false, emailError: 'The email service refused the message. Check the Resend key and sending domain.' };
  }

  // The email is out: from here on, a database error is logged, never reported as a failed send.
  await afterSent( () => prismadb.contactReply.update( { where: { id: replyId }, data: { emailSent: true, sentAt: new Date() } } ), { contactId: contact.id, replyId } );
  return { emailSent: true, emailError: null };
}

export const listReplies = ( contactId ) => prismadb.contactReply.findMany( {
  where: { contactId },
  orderBy: { createdAt: 'desc' },
  select: REPLY_SELECT
} );

/**
 * Saves a reply, emails it unless `sendEmail` is false, and marks the contact
 * replied. Refuses up front when the reply could not be emailed at all.
 * @returns {Promise<{ reply: object, emailSent: boolean, emailError: string | null }>}
 */
export async function createReply( contactId, body ) {
  const { message, sendEmail } = parseReplyBody( body, { sendEmailByDefault: true } );
  const contact = await requireContact( contactId );
  if ( !canEmailContact( contact ) ) {throw new HttpError( STATUS_CODES.BAD_REQUEST, 'Invalid contact email' );}
  const sender = await findReplySender();
  if ( !sender ) {throw new HttpError( STATUS_CODES.NOT_FOUND, 'User not found' );}

  const { id: replyId } = await prismadb.contactReply.create( {
    data: { contactId, message, emailSent: false, sentAt: null },
    select: { id: true }
  } );
  const delivery = sendEmail ? await deliverReply( { contact, replyId, message, sender } ) : NO_DELIVERY;
  // Only a reply the person actually received answers them; a failed email keeps the
  // message in "To answer".
  if ( delivery.emailSent ) {
    await afterSent( () => prismadb.contact.update( { where: { id: contactId }, data: { status: 'replied' } } ), { contactId, replyId } );
  } else if ( !sendEmail ) {
    await prismadb.contact.update( { where: { id: contactId }, data: { status: 'replied' } } );
  }

  return { reply: await replyAfter( delivery, replyId, message ), ...delivery };
}

/** The saved reply; after a sent email, a failed read returns what is known instead of an error. */
const replyAfter = ( delivery, replyId, message ) => ( delivery.emailSent
  ? afterSent( () => findReply( replyId ), { replyId }, { id: replyId, message, emailSent: true, sentAt: new Date() } )
  : findReply( replyId ) );

/** Edits a reply and, when `sendEmail` is true, emails the new text. */
export async function updateReply( contactId, replyId, body ) {
  const { message, sendEmail } = parseReplyBody( body, { sendEmailByDefault: false } );
  await requireOwnReply( contactId, replyId );
  const contact = await requireContact( contactId );

  await prismadb.contactReply.update( { where: { id: replyId }, data: { message } } );
  const delivery = sendEmail ? await deliverReply( { contact, replyId, message, sender: await findReplySender() } ) : NO_DELIVERY;
  if ( delivery.emailSent ) {
    await afterSent( () => prismadb.contact.update( { where: { id: contactId }, data: { status: 'replied' } } ), { contactId, replyId } );
  }

  return { reply: await replyAfter( delivery, replyId, message ), ...delivery };
}

export async function deleteReply( contactId, replyId ) {
  await requireOwnReply( contactId, replyId );
  await prismadb.contactReply.delete( { where: { id: replyId } } );
  // The status stays: an emailed reply is still in their inbox, so the message has been answered.
  // Reopening it would invite a second answer to someone who already has one.
}
