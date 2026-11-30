// Server-only entry point. Never import this from client components.
export { getAdminProfile, getOwnerAvatar, getPublicProfile, updateAdminProfile } from './profile-service';
export { formatUserData, normalizeOptionalField, normalizeStats } from './user-formatter';
