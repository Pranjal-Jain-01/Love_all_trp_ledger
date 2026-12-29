// OrganisationContext - Global organisation state management
// Provides organisation state and methods to all components

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { organisationService } from '../services/organisation/organisation.service';
import { useAuth } from './AuthContext';

const OrganisationContext = createContext(null);

export function OrganisationProvider({ children }) {
  const { user, hasPermission } = useAuth();
  const [organisations, setOrganisations] = useState([]);
  const [currentOrg, setCurrentOrg] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadOrganisations = useCallback(async () => {
    if (!user) {
      setOrganisations([]);
      setCurrentOrg(null);
      return;
    }

    setLoading(true);
    try {
      const role = (user.organisationRole || user.role || '').replace(/[-\s]/g, '_').toUpperCase();
      const response = role === 'FIELD_WORKER'
        ? await organisationService.getMine()
        : await organisationService.list();
      const payload = response?.organisations ?? response?.data ?? response;
      const orgs = Array.isArray(payload) ? payload : (payload?.id ? [payload] : []);
      setOrganisations(orgs);

      // Restore current org from localStorage
      const storedOrgId = localStorage.getItem('currentOrganisationId');
      if (storedOrgId) {
        const storedOrg = orgs.find(o => o.id === storedOrgId);
        if (storedOrg) {
          setCurrentOrg(storedOrg);
        } else if (orgs.length > 0) {
          setCurrentOrg(orgs[0]);
        }
      } else if (orgs.length > 0) {
        setCurrentOrg(orgs[0]);
      }
    } catch (err) {
      // 403 Forbidden is expected for roles without organisation-list access
      // (e.g. field workers); surface only unexpected errors.
      if (err?.status !== 403) {
        console.error('Failed to load organisations:', err);
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Load only the data allowed for the authenticated role.
  useEffect(() => {
    void loadOrganisations();
  }, [loadOrganisations]);

  const switchOrganisation = useCallback((orgId) => {
    const org = organisations.find(o => o.id === orgId);
    if (org) {
      setCurrentOrg(org);
      localStorage.setItem('currentOrganisationId', orgId);
      return org;
    }
    return null;
  }, [organisations]);

  const createOrganisation = useCallback(async (data) => {
    const response = await organisationService.create(data);
    const newOrg = response.organisation || response.data || response;
    setOrganisations(prev => [...prev, newOrg]);
    return newOrg;
  }, []);

  const updateOrganisation = useCallback(async (orgId, data) => {
    const response = await organisationService.update(orgId, data);
    const updatedOrg = response.organisation || response.data || response;
    setOrganisations(prev => prev.map(o => o.id === orgId ? updatedOrg : o));
    if (currentOrg?.id === orgId) {
      setCurrentOrg(updatedOrg);
    }
    return updatedOrg;
  }, [currentOrg]);

  const deleteOrganisation = useCallback(async (orgId) => {
    await organisationService.delete(orgId);
    setOrganisations(prev => prev.filter(o => o.id !== orgId));
    if (currentOrg?.id === orgId) {
      const nextOrg = organisations.find(o => o.id !== orgId);
      setCurrentOrg(nextOrg || null);
      if (nextOrg) {
        localStorage.setItem('currentOrganisationId', nextOrg.id);
      } else {
        localStorage.removeItem('currentOrganisationId');
      }
    }
  }, [currentOrg, organisations]);

  // Get user's role in current organisation
  const currentOrgRole = currentOrg?.userRole || currentOrg?.role || 'member';

  const value = {
    organisations,
    currentOrganisation: currentOrg,
    currentOrgRole,
    loading,
    switchOrganisation,
    createOrganisation,
    updateOrganisation,
    deleteOrganisation,
    refreshOrganisations: loadOrganisations,
    isOrgAdmin: ['admin', 'owner'].includes(currentOrgRole),
    isOrgManager: ['admin', 'owner', 'manager'].includes(currentOrgRole),
  };

  return (
    <OrganisationContext.Provider value={value}>
      {children}
    </OrganisationContext.Provider>
  );
}

export function useOrganisationContext() {
  const context = useContext(OrganisationContext);
  if (!context) {
    throw new Error('useOrganisationContext must be used within OrganisationProvider');
  }
  return context;
}

export default OrganisationContext;
