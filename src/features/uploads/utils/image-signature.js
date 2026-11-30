// The browser declares a file's type; these checks read the first bytes instead.

// Plain byte arrays, so the same check runs in the browser (before uploading) and on the server.
const startsWith = ( bytes, expected, offset = 0 ) => expected.every( ( value, index ) => bytes[offset + index] === value );
const ascii = text => [...text].map( character => character.charCodeAt( 0 ) );

/** The type the bytes (a Buffer or Uint8Array) prove: 'image/png', 'image/jpeg', 'image/webp', or null. */
export function imageTypeOf( bytes ) {
  if ( !( bytes instanceof Uint8Array ) || bytes.length < 12 ) {return null;}
  if ( startsWith( bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] ) ) {return 'image/png';}
  if ( startsWith( bytes, [0xff, 0xd8, 0xff] ) ) {return 'image/jpeg';}
  if ( startsWith( bytes, ascii( 'RIFF' ) ) && startsWith( bytes, ascii( 'WEBP' ), 8 ) ) {return 'image/webp';}
  return null;
}

/** True when the bytes start like a PNG, JPEG or WebP file. */
export const isImageBuffer = buffer => Boolean( imageTypeOf( buffer ) );

/** True when the bytes start like a PDF (`%PDF-`). */
export const isPdfBuffer = bytes => bytes instanceof Uint8Array && startsWith( bytes, ascii( '%PDF-' ) );

/** In the browser: true when a picked File's first bytes match `kind` ('image' or 'pdf'), whatever its name says. */
export async function fileBytesMatch( file, kind ) {
  try {
    const bytes = new Uint8Array( await file.slice( 0, 12 ).arrayBuffer() );
    return kind === 'pdf' ? isPdfBuffer( bytes ) : Boolean( imageTypeOf( bytes ) );
  } catch {
    // Unreadable here: let the server decide (it checks the bytes too).
    return true;
  }
}
