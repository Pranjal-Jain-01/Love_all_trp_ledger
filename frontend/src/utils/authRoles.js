const BACKEND_ROLE_MAP = {
  ORG_ADMIN: 'ngo_admin',
  NGO_ADMIN: 'ngo_admin',
  FINANCE_OFFICER: 'finance_officer',
  FIELD_WORKER: 'field_worker',
  SUPERVISOR: 'supervisor',
  PROGRAMME_MANAGER: 'programme_manager',
};

const FRONTEND_ROLES = new Set(Object.values(BACKEND_ROLE_MAP));

function normaliseRoleValue(value) {
  if (typeof value !== 'string') return null;
  const role = value.trim();
  if (!role) return null;
  if (FRONTEND_ROLES.has(role.toLowerCase())) return role.toLowerCase();
  return BACKEND_ROLE_MAP[role.replace(/[\s-]+/g, '_').toUpperCase()] || null;
}

export function resolveFrontendRole(user) {
  if (!user || typeof user !== 'object') return null;

  // Organisation roles are authoritative for normal USER accounts and map
  // directly to the workspaces enforced by the frontend route permissions.
  return normaliseRoleValue(user.organisationRole) || normaliseRoleValue(user.role);
}
