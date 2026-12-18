// Hooks Index
// Central export for all frontend hooks

export { useAuth } from './useAuth';
export { useRole } from './useRole';
export { useOrganisation } from './useOrganisation';
export { useApi, usePaginatedApi, useMutation } from './useApi';

export default {
  useAuth,
  useRole,
  useOrganisation,
  useApi,
  usePaginatedApi,
  useMutation,
};