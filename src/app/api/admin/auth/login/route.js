import STATUS_CODES from '@/shared/constants/status';
import { setAuthCookies } from '@/features/auth/server';
import { DataResponse } from '@/server/http';
import prismadb from '@/server/db';
import { consumeRateLimit, getClientKey } from '@/server/security';
import { logger } from '@/server/observability';
import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { withApiRoute } from '@/server/observability';

const LOGIN_RATE_LIMIT = { limit: 10, windowMs: 15 * 60 * 1000 };
const MAX_USERNAME_LENGTH = 100;
const MAX_PASSWORD_LENGTH = 200;

const invalidCredentials = () => NextResponse.json(
  DataResponse( STATUS_CODES.UNAUTHORIZED, 'Invalid credentials', null ),
  { status: STATUS_CODES.UNAUTHORIZED }
);

function readCredentials( body ) {
  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const valid = username && password && username.length <= MAX_USERNAME_LENGTH && password.length <= MAX_PASSWORD_LENGTH;
  return valid ? { username, password } : null;
}

async function handlePOST( req ) {
  const rateLimit = consumeRateLimit( getClientKey( req, 'admin-login' ), LOGIN_RATE_LIMIT );
  if ( !rateLimit.allowed ) {
    logger.warn( 'login_rate_limited' );
    return NextResponse.json( DataResponse( 429, 'Too many login attempts', null ), { status: 429 } );
  }

  try {
    const credentials = readCredentials( await req.json().catch( () => ( {} ) ) );
    if ( !credentials ) {
      logger.warn( 'login_failed', { reason: 'malformed_request' } );
      return invalidCredentials();
    }

    const admin = await prismadb.admin.findUnique( { where: { username: credentials.username } } );
    const reason = !admin ? 'unknown_user' : !admin.isActive ? 'inactive_account' : !( await bcrypt.compare( credentials.password, admin.password ) ) ? 'wrong_password' : null;
    if ( reason ) {
      logger.warn( 'login_failed', { reason } );
      return invalidCredentials();
    }

    const response = NextResponse.json( DataResponse( STATUS_CODES.SUCCESS, 'Login success', null ), { status: STATUS_CODES.SUCCESS } );
    const signedIn = setAuthCookies( response, admin );
    logger.info( 'login_succeeded', { adminId: admin.id } );
    return signedIn;
  } catch ( error ) {
    // The browser only learns that sign-in is unavailable; the log says why (database, JWT secret…).
    logger.error( 'login_error', { error } );
    return NextResponse.json( DataResponse( STATUS_CODES.SERVER_ERROR, 'Login unavailable', null ), { status: STATUS_CODES.SERVER_ERROR } );
  }
}

export const POST = withApiRoute( handlePOST, '/api/admin/auth/login' );
