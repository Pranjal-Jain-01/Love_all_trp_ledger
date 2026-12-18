// useOrganisation Hook - Frontend organisation context hook
// Mirrors backend/middleware/organisation.middleware.js

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { organisationService } from '../services/organisation/organisation.service';

export function useOrganisation() {
  const { user } = useAuth();
  const [currentOrg, setCurrentOrg] = useState(null);
  const [organisations, setOrganisations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load user's organisations on mount
  useEffect(() => {
    if (user) {
      loadOrganisations();
    }
  }, [user]);

  const loadOrganisations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await organisationService.list();
      const orgs = response.organisations || response.data || response;
      setOrganisations(orgs);

      // Set current org from localStorage or first org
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
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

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
    setError(null);
    try {
      const response = await organisationService.create(data);
      const newOrg = response.organisation || response.data || response;
      setOrganisations(prev => [...prev, newOrg]);
      return newOrg;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const updateOrganisation = useCallback(async (orgId, data) => {
    setError(null);
    try {
      const response = await organisationService.update(orgId, data);
      const updatedOrg = response.organisation || response.data || response;
      setOrganisations(prev => prev.map(o => o.id === orgId ? updatedOrg : o));
      if (currentOrg?.id === orgId) {
        setCurrentOrg(updatedOrg);
      }
      return updatedOrg;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [currentOrg]);

  const deleteOrganisation = useCallback(async (orgId) => {
    setError(null);
    try {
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
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [currentOrg, organisations]);

  const getMembers = useCallback(async (orgId, params = {}) => {
    setError(null);
    try {
      return await organisationService.getMembers(orgId, params);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const inviteMember = useCallback(async (orgId, email, role) => {
    setError(null);
    try {
      return await organisationService.inviteUser(orgId, email, role);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const updateMemberRole = useCallback(async (orgId, memberId, data) => {
    setError(null);
    try {
      return await organisationService.updateMember(orgId, memberId, data);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const removeMember = useCallback(async (orgId, memberId) => {
    setError(null);
    try {
      return await organisationService.removeMember(orgId, memberId);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  // Get user's role in current organisation
  const currentOrgRole = currentOrg?.userRole || currentOrg?.role || 'member';

  // Check if user is owner/admin of current organisation
  const isOrgAdmin = ['admin', 'owner'].includes(currentOrgRole);
  const isOrgManager = ['admin', 'owner', 'manager'].includes(currentOrgRole);

  return {
    currentOrganisation: currentOrg,
    organisations,
    loading,
    error,
    currentOrgRole,
    isOrgAdmin,
    isOrgManager,
    switchOrganisation,
    createOrganisation,
    updateOrganisation,
    deleteOrganisation,
    getMembers,
    inviteMember,
    updateMemberRole,
    removeMember,
    refreshOrganisations: loadOrganisations,
  };
}

export default useOrganisation;