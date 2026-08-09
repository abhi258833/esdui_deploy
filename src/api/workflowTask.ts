import { siteConfig } from "../config/siteConfig";
import axiosInstance from "./axiosInstance";

/**
 * Interface for workflow search parameters
 */
export interface WorkflowSearchParams {
  sort?: string;
  page?: number;
  size?: number;
  configuration?: string;
  query?: string;
  [key: string]: any; // For filter params (f.*)
}

/**
 * Search workflow objects with filtering
 */
export const getWorkflowObjects = async (params: WorkflowSearchParams = {}) => {
  const queryParams = new URLSearchParams();
  
  // Add standard params
  if (params.sort) queryParams.append('sort', params.sort);
  if (params.page !== undefined) queryParams.append('page', params.page.toString());
  if (params.size) queryParams.append('size', params.size.toString());
  if (params.configuration) queryParams.append('configuration', params.configuration);
  if (params.query) queryParams.append('query', params.query);
  
  // Add filter params (those starting with 'f.')
  Object.keys(params).forEach(key => {
    if (key.startsWith('f.')) {
      const value = params[key];
      if (Array.isArray(value)) {
        value.forEach(v => {
          queryParams.append(key, v.toString());
        });
      } else if (value) {
        queryParams.append(key, value.toString());
      }
    }
  });

  queryParams.append('embed', 'thumbnail');
  queryParams.append('embed', 'item/thumbnail');

  const relativeUrl = `/api/discover/search/objects?${queryParams.toString()}`;
  console.log(`[WorkflowTask API] Search request:`, relativeUrl);
  console.log(`[WorkflowTask API] Params received:`, params);

  try {
    const response = await axiosInstance.get(relativeUrl);
    return response.data;
  } catch (error: any) {
    console.error(`[WorkflowTask API] Search request failed:`, error.response?.status, error.response?.data);
    throw error;
  }
};

/**
 * Get submitters facet
 */
export const getWorkflowSubmittersFacet = async (params: WorkflowSearchParams = {}) => {
  return getWorkflowFacet('submitter', params);
};

/**
 * Get item types facet
 */
export const getWorkflowItemTypesFacet = async (params: WorkflowSearchParams = {}) => {
  return getWorkflowFacet('itemtype', params);
};

/**
 * Get named resource types facet
 */
export const getWorkflowNamedResourceTypesFacet = async (params: WorkflowSearchParams = {}) => {
  return getWorkflowFacet('namedresourcetype', params);
};

/**
 * Generic facet fetching function
 */
const getWorkflowFacet = async (facetName: string, params: WorkflowSearchParams = {}) => {
  const queryParams = new URLSearchParams();
  
  queryParams.append('page', (params.page || 0).toString());
  queryParams.append('size', (params.size || 10).toString());
  queryParams.append('configuration', params.configuration || 'workflow');

  if (params.query) {
    queryParams.append('query', params.query);
  }

  // Add filter params (starting with 'f.')
  Object.keys(params).forEach(key => {
    if (key.startsWith('f.')) {
      const value = params[key];
      if (Array.isArray(value)) {
        value.forEach(v => {
          queryParams.append(key, v.toString());
        });
      } else if (value) {
        queryParams.append(key, value.toString());
      }
    }
  });

  const relativeUrl = `/api/discover/facets/${facetName}?${queryParams.toString()}`;
  console.log(`[WorkflowTask API] Facet request for ${facetName}:`, relativeUrl);

  try {
    const response = await axiosInstance.get(relativeUrl);
    return response.data;
  } catch (error: any) {
    console.error(`[WorkflowTask API] Facet request failed:`, error.response?.status, error.response?.data);
    return { _embedded: { values: [] } };
  }
};

/**
 * ===== TASK ACTION ENDPOINTS =====
 * These handle the actual workflow actions: claim, approve, reject, delete
 */

/**
 * Claim a pool task
 * POST /api/workflow/claimedtasks
 * Body: Text URI-List format pointing to the pool task
 */
export const claimedtask = async (id: string) => {
  const url = `/api/workflow/claimedtasks`;
  const body = `${siteConfig.apiEndpoint}/api/workflow/pooltasks/${id}`;
  
  console.log('[WorkflowTask API] Claiming task ID:', id);

  try {
    const response = await axiosInstance.post(
      url,
      body,
      {
        headers: {
          "Content-Type": "text/uri-list",
        },
      }
    );
    console.log('[WorkflowTask] Task claimed successfully:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('[WorkflowTask] Error claiming task:', error.response?.status, error.response?.data);
    throw error;
  }
};

/**
 * Approve a claimed task
 * POST /api/workflow/claimedtasks/{id}
 * Params: submit_approve=true
 */
export const approveClaimedTask = async (id: number) => {
  const url = `/api/workflow/claimedtasks/${id}?submit_approve=true`;

  console.log('[WorkflowTask API] Approving task ID:', id);

  try {
    const response = await axiosInstance.post(
      url,
      null,
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );
    console.log('[WorkflowTask] Task approved successfully:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('[WorkflowTask] Error approving task:', error.response?.status, error.response?.data);
    throw error;
  }
};

/**
 * Reject a claimed task with optional reason
 * POST /api/workflow/claimedtasks/{id}
 * Params: submit_reject=true, reason=<text>
 */
export const rejectClaimedTask = async (id: number, reason: string) => {
  const url = `/api/workflow/claimedtasks/${id}?submit_reject=true&reason=${encodeURIComponent(reason)}`;

  console.log('[WorkflowTask API] Rejecting task ID:', id);

  try {
    const response = await axiosInstance.post(
      url,
      null,
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );
    console.log('[WorkflowTask] Task rejected successfully:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('[WorkflowTask] Error rejecting task:', error.response?.status, error.response?.data);
    throw error;
  }
};

/**
 * Delete a claimed task (return to pool)
 * DELETE /api/workflow/claimedtasks/{id}
 */
export const deleteClaimedTask = async (id: number) => {
  const url = `/api/workflow/claimedtasks/${id}`;

  console.log('[WorkflowTask API] Returning task to pool, ID:', id);

  try {
    const response = await axiosInstance.delete(url);
    console.log('[WorkflowTask] Task returned to pool successfully');
    return response.data;
  } catch (error: any) {
    console.error('[WorkflowTask] Error returning task to pool:', error.response?.status, error.response?.data);
    throw error;
  }
};
