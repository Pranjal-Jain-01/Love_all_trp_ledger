// useApi Hook - Generic API data fetching hook
// Reusable hook for all service calls

import { useState, useEffect, useCallback } from 'react';

export function useApi(apiCall, dependencies = [], options = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiCall(...args);
      setData(result);
      return result;
    } catch (err) {
      setError(err);
      if (options.onError) options.onError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiCall, options]);

  useEffect(() => {
    if (options.immediate !== false) {
      execute();
    }
  }, dependencies); // eslint-disable-line react-hooks/exhaustive-deps

  const refetch = useCallback(() => execute(), [execute]);

  return { data, loading, error, execute, refetch };
}

// Paginated data hook
export function usePaginatedApi(apiCall, dependencies = [], options = {}) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: options.limit || 10,
    total: 0,
    totalPages: 0,
  });

  const fetchPage = useCallback(async (page = 1, params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiCall({
        page,
        limit: pagination.limit,
        ...params,
      });

      const items = result.data || result.items || result;
      const meta = result.meta || result.pagination || {};

      if (page === 1) {
        setData(items);
      } else {
        setData(prev => [...prev, ...items]);
      }

      setPagination(prev => ({
        ...prev,
        page,
        total: meta.total || 0,
        totalPages: meta.totalPages || Math.ceil((meta.total || 0) / prev.limit),
      }));

      return { items, meta };
    } catch (err) {
      setError(err);
      if (options.onError) options.onError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiCall, pagination.limit, options]);

  useEffect(() => {
    if (options.immediate !== false) {
      fetchPage(1);
    }
  }, dependencies); // eslint-disable-line react-hooks/exhaustive-deps

  const loadMore = useCallback(() => {
    if (!loading && pagination.page < pagination.totalPages) {
      return fetchPage(pagination.page + 1);
    }
  }, [fetchPage, loading, pagination.page, pagination.totalPages]);

  const refetch = useCallback(() => fetchPage(1), [fetchPage]);

  return { data, loading, error, pagination, loadMore, refetch, fetchPage };
}

// Mutation hook for create/update/delete
export function useMutation(mutationFn, options = {}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const mutate = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      const result = await mutationFn(...args);
      setSuccess(true);
      if (options.onSuccess) options.onSuccess(result);
      return result;
    } catch (err) {
      setError(err);
      if (options.onError) options.onError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [mutationFn, options]);

  const reset = useCallback(() => {
    setError(null);
    setSuccess(false);
  }, []);

  return { mutate, loading, error, success, reset };
}

export default { useApi, usePaginatedApi, useMutation };