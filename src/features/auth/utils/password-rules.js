// The password rules, shared by the change-password form (a live checklist) and the server.

export const PASSWORD_RULES = [
  { id: 'length', label: '12 to 128 characters', test: value => value.length >= 12 && value.length <= 128 },
  { id: 'lower', label: 'A lowercase letter', test: value => /[a-z]/.test( value ) },
  { id: 'upper', label: 'An uppercase letter', test: value => /[A-Z]/.test( value ) },
  { id: 'number', label: 'A number', test: value => /\d/.test( value ) },
  { id: 'symbol', label: 'A symbol, such as ! or #', test: value => /[^A-Za-z0-9\s]/.test( value ) }
];

export const isStrongPassword = value => typeof value === 'string' && PASSWORD_RULES.every( rule => rule.test( value ) );
