// Context Index
// Central export for all React contexts

export { AuthProvider, useAuthContext, default as AuthContext } from './AuthContext';
export { OrganisationProvider, useOrganisationContext, default as OrganisationContext } from './OrganisationContext';

export default {
  AuthProvider,
  useAuthContext,
  AuthContext,
  OrganisationProvider,
  useOrganisationContext,
  OrganisationContext,
};