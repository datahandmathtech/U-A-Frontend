import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { logout } from './authSlice';

const API_BASE_URL = import.meta.env.VITE_API_URL || (typeof window !== 'undefined' ? `${window.location.origin}/api` : '/api');

const baseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as any).auth.token || sessionStorage.getItem('token') || localStorage.getItem('token');
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);
  if (result.error && result.error.status === 401) {
    api.dispatch(logout());
  }
  return result;
};

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  refetchOnFocus: false,
  refetchOnReconnect: false,
  keepUnusedDataFor: 600,
  tagTypes: ['User', 'Project', 'Lead', 'Invoice', 'Inventory', 'Production', 'Dispatch', 'Attendance', 'Drawing', 'Category', 'Unit', 'Vendor', 'Waste', 'Machine', 'ProductChat', 'CashBook', 'Maintenance'],
  endpoints: (builder) => ({
    // VENDOR ENDPOINTS
    getVendors: builder.query<any[], { month?: string, fy?: string } | void>({
      query: (params) => {
        if (params && (typeof params === 'object') && (params.month || params.fy)) {
          const searchParams = new URLSearchParams();
          if (params.month) searchParams.append('month', params.month);
          if (params.fy) searchParams.append('fy', params.fy);
          return { url: `/vendors?${searchParams.toString()}` };
        }
        return { url: '/vendors' };
      },
      providesTags: ['Vendor'],
    }),
    getVendorLedger: builder.query<any[], string>({
      query: (id) => `/vendors/${id}/ledger`,
      providesTags: ['Vendor', 'Production'],
    }),
    createVendor: builder.mutation<any, Partial<any>>({
      query: (vendor) => ({
        url: '/vendors',
        method: 'POST',
        body: vendor,
      }),
      invalidatesTags: ['Vendor'],
    }),
    updateVendor: builder.mutation<any, { id: string, vendor: Partial<any> }>({
      query: ({ id, vendor }) => ({
        url: `/vendors/${id}`,
        method: 'PUT',
        body: vendor,
      }),
      invalidatesTags: ['Vendor'],
    }),
    deleteVendor: builder.mutation<{ success: boolean; id: string }, string>({
      query: (id) => ({
        url: `/vendors/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Vendor'],
    }),

    getLeads: builder.query<any[], void>({
      query: () => '/leads',
      providesTags: ['Lead'],
    }),
    createLead: builder.mutation<any, Partial<any>>({
      query: (body) => ({
        url: '/leads',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Lead'],
    }),
    getProjects: builder.query<any[], void>({
      query: () => '/projects',
      providesTags: ['Project'],
    }),
    createProject: builder.mutation<any, Partial<any>>({
      query: (body) => ({
        url: '/projects',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Project'],
    }),
    getInvoices: builder.query<any[], void>({
      query: () => '/invoices',
      providesTags: ['Invoice']
    }),
    createInvoice: builder.mutation<any, Partial<any>>({
      query: (body) => ({ url: '/invoices', method: 'POST', body }),
      invalidatesTags: ['Invoice']
    }),
    getDrawings: builder.query<any[], string>({
      query: (projectId) => `/drawings/${projectId}`,
      providesTags: (_result, _error, id) => [{ type: 'Drawing', id }],
    }),
    addDrawing: builder.mutation<any, Partial<any>>({
      query: (body) => ({ url: '/drawings', method: 'POST', body }),
      invalidatesTags: (_result, _error, { projectId }) => [{ type: 'Drawing', id: projectId }],
    }),
    approveDrawing: builder.mutation<any, { id: string, body: Partial<any> }>({
      query: ({ id, body }) => ({ url: `/drawings/${id}/approve`, method: 'POST', body }),
      invalidatesTags: (_result, _error, { body }) => [{ type: 'Drawing', id: body.projectId }],
    }),
    deleteDrawing: builder.mutation<any, { id: string; projectId: string }>({
      query: ({ id }) => ({ url: `/drawings/${id}`, method: 'DELETE' }),
      invalidatesTags: (_result, _error, { projectId }) => [{ type: 'Drawing', id: projectId }]
    }),
    updateDrawing: builder.mutation<any, { id: string; projectId: string; body: { title: string; comments?: string } }>({
      query: ({ id, body }) => ({ url: `/drawings/${id}`, method: 'PATCH', body }),
      invalidatesTags: (_result, _error, { projectId }) => [{ type: 'Drawing', id: projectId }]
    }),
    uploadFiles: builder.mutation<{ success: boolean; urls: string[] }, FormData>({
      query: (body) => ({
        url: '/upload',
        method: 'POST',
        body,
      }),
    }),
    getInventory: builder.query<any[], string | void>({
      query: (fyYear) => fyYear ? `/inventory?fyYear=${fyYear}` : '/inventory',
      providesTags: ['Inventory']
    }),
    getItemLogs: builder.query<{ item: any; logs: any[] } | any[], string>({
      query: (itemId) => `/inventory/item-logs/${itemId}`,
      providesTags: ['Inventory']
    }),
    updateInventoryLog: builder.mutation<any, { id: string, data: any }>({
      query: ({ id, data }) => ({ url: `/inventory/logs/${id}`, method: 'PUT', body: data }),
      invalidatesTags: ['Inventory']
    }),
    deleteInventoryLog: builder.mutation<any, string>({
      query: (id) => ({ url: `/inventory/logs/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Inventory']
    }),
    deductInventory: builder.mutation<any, { inventoryId: string, usedQuantity: number, wasteQuantity: number, projectName: string, projectId?: string, slabId?: string, pieceId?: string, pieceName?: string, length?: number | string, width?: number | string, thickness?: number | string, date: string }>({
      query: (body) => ({ url: '/inventory/deduct', method: 'POST', body }),
      invalidatesTags: ['Inventory', 'Waste', 'Production', 'Project']
    }),
    getProjectHierarchy: builder.query<any[], void>({
      query: () => '/slabs/project-hierarchy',
      providesTags: ['Production', 'Project']
    }),
    createInventory: builder.mutation<any, Partial<any>>({
      query: (body) => ({ url: '/inventory', method: 'POST', body }),
      invalidatesTags: ['Inventory']
    }),
    getProductionLogs: builder.query<any[], void>({
      query: () => '/production',
      providesTags: ['Production']
    }),
    login: builder.mutation<any, any>({
      query: (body) => ({ url: '/user-auth/login', method: 'POST', body })
    }),
    registerUser: builder.mutation<any, any>({
      query: (body) => ({ url: '/user-auth/register', method: 'POST', body })
    }),
    getMachines: builder.query<any[], void>({
      query: () => '/machines',
      providesTags: ['Machine']
    }),
    getLiveFeed: builder.query<any[], string | void>({
      query: (date) => date ? `/live-feed?date=${date}` : '/live-feed',
      providesTags: ['Attendance', 'Production']
    }),
    punchIn: builder.mutation<any, any>({
      query: (body) => ({ url: '/hr/attendance/checkin', method: 'POST', body }),
      invalidatesTags: ['Attendance']
    }),
    punchOut: builder.mutation<any, void>({
      query: () => ({ url: '/hr/attendance/checkout', method: 'POST' }),
      invalidatesTags: ['Attendance']
    }),
    getActiveSession: builder.query<any, void>({
      query: () => '/hr/attendance/active',
      providesTags: ['Attendance']
    }),
    machineClockIn: builder.mutation<any, any>({
      query: (body) => ({ url: '/machine-logs/clock-in', method: 'POST', body }),
      invalidatesTags: ['Production', 'Attendance']
    }),
    machineClockOut: builder.mutation<any, any>({
      query: (body) => ({ url: '/machine-logs/clock-out', method: 'POST', body }),
      invalidatesTags: ['Production', 'Attendance']
    }),
    getDailyMachineLogs: builder.query<any[], void>({
      query: () => '/machine-logs/daily-logs',
      providesTags: ['Attendance', 'Production']
    }),
    approveMachineLog: builder.mutation<any, { id: string, projectId: string, productId?: string, productName?: string }>({
      query: ({ id, projectId, productId, productName }) => ({ url: `/machine-logs/approve/${id}`, method: 'PUT', body: { projectId, productId, productName } }),
      invalidatesTags: ['Production', 'Attendance']
    }),
    rejectMachineLog: builder.mutation<any, string>({
      query: (id) => ({ url: `/machine-logs/reject/${id}`, method: 'PUT' }),
      invalidatesTags: ['Production', 'Attendance']
    }),
    editMachineLog: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({ url: `/machine-logs/${id}`, method: 'PUT', body: data }),
      invalidatesTags: ['Production', 'Attendance']
    }),
    deleteMachineLog: builder.mutation<any, string>({
      query: (id) => ({ url: `/machine-logs/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Production', 'Attendance']
    }),
    getWorkOrders: builder.query<any[], void>({
      query: () => '/production/work-orders',
      providesTags: ['Production']
    }),
    getMachineLogs: builder.query<any[], void>({
      query: () => '/machine-logs',
      providesTags: ['Production']
    }),
    getStaffSalary: builder.query<any[], void>({
      query: () => '/hr/staff-salary',
      providesTags: ['Attendance'],
    }),
    getStaffList: builder.query<any[], void>({
      query: () => '/hr/staff',
      providesTags: ['Attendance'],
    }),
    deleteStaff: builder.mutation<any, string>({
      query: (id) => ({ url: `/hr/staff/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Attendance', 'Production']
    }),
    editStaff: builder.mutation<any, { id: string, data: any }>({
      query: ({ id, data }) => ({ url: `/hr/staff/${id}`, method: 'PUT', body: data }),
      invalidatesTags: ['Attendance', 'Production']
    }),

    getCategories: builder.query<any[], void>({
      query: () => '/categories',
      providesTags: ['Category']
    }),
    createCategory: builder.mutation<any, { name: string }>({
      query: (body) => ({
        url: '/categories',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Category']
    }),
    deleteCategory: builder.mutation<any, string>({
      query: (id) => ({
        url: `/categories/${id}`,
        method: 'DELETE'
      }),
      invalidatesTags: ['Category']
    }),

    getUnits: builder.query<any[], void>({
      query: () => '/units',
      providesTags: ['Unit']
    }),
    createUnit: builder.mutation<any, { name: string }>({
      query: (body) => ({
        url: '/units',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Unit']
    }),
    deleteUnit: builder.mutation<any, string>({
      query: (id) => ({
        url: `/units/${id}`,
        method: 'DELETE'
      }),
      invalidatesTags: ['Unit']
    }),

    addMachine: builder.mutation<any, Partial<any>>({
      query: (body) => ({
        url: '/machines',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Machine', 'Production'],
    }),
    deleteMachine: builder.mutation<any, string>({
      query: (id) => ({
        url: `/machines/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Machine', 'Production'],
    }),
    updateProductionLog: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({
        url: `/production/${id}/complete`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Production'],
    }),
    createProductionLog: builder.mutation<any, Partial<any>>({
      query: (body) => ({ url: '/production', method: 'POST', body }),
      invalidatesTags: ['Production']
    }),
    getAllSlabNames: builder.query<string[], void>({
      query: () => '/slabs/all-names',
      providesTags: ['Production']
    }),
    getSlabs: builder.query<any[], string>({
      query: (projectId) => `/slabs/project/${projectId}`,
      providesTags: ['Production']
    }),
    addPieces: builder.mutation<any, { slabId: string; data: any }>({
      query: ({ slabId, data }) => ({
        url: `/slabs/${slabId}/pieces`,
        method: 'POST',
        body: data
      }),
      invalidatesTags: ['Production', 'Project', 'ProductChat']
    }),
    getAllPieces: builder.query<any[], void>({
      query: () => `/slabs/pieces`,
      providesTags: ['Production']
    }),
    createSlab: builder.mutation<any, any>({
      query: (body) => ({ url: '/slabs', method: 'POST', body }),
      invalidatesTags: ['Production', 'Project', 'ProductChat']
    }),
    bulkCreateSlabs: builder.mutation<any, { projectId: string; slabs: any[] }>({
      query: (body) => ({ url: '/slabs/bulk-create', method: 'POST', body }),
      invalidatesTags: ['Production', 'Project', 'ProductChat']
    }),
    updateSlab: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({ url: `/slabs/${id}`, method: 'PUT', body: data }),
      invalidatesTags: ['Production', 'Project', 'ProductChat']
    }),
    deleteSlab: builder.mutation<any, string>({
      query: (id) => ({ url: `/slabs/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Production', 'Project', 'ProductChat']
    }),
    syncSlabs: builder.mutation<any, string>({
      query: (projectId) => ({ url: `/projects/${projectId}/sync-slabs`, method: 'POST' }),
      invalidatesTags: ['Production', 'Project', 'ProductChat']
    }),
    updatePiece: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({ url: `/slabs/piece/${id}`, method: 'PUT', body: data }),
      invalidatesTags: ['Production', 'Project', 'ProductChat']
    }),
    deletePiece: builder.mutation<any, string>({
      query: (id) => ({ url: `/slabs/piece/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Production', 'Project', 'ProductChat']
    }),
    createPieceLog: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({ url: `/slabs/piece/${id}/log`, method: 'POST', body: data }),
      invalidatesTags: ['Production', 'Project', 'ProductChat']
    }),
    createMaterialLog: builder.mutation<any, Partial<any>>({
      query: (body) => ({ url: '/production/material-log', method: 'POST', body }),
      invalidatesTags: ['Production']
    }),
    getPendingApprovals: builder.query<any[], void>({
      query: () => '/production/pending-approvals',
      providesTags: ['Production']
    }),
    approveMaterialLog: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({
        url: `/production/${id}/approve`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Production', 'Project', 'ProductChat']
    }),
    getApprovedLogs: builder.query<any[], void>({
      query: () => '/production/approved-logs',
      providesTags: ['Production']
    }),
    getActiveOutLogs: builder.query<any[], void>({
      query: () => '/production/active-out-logs',
      providesTags: ['Production']
    }),
    getRejectedLogs: builder.query<any[], void>({
      query: () => '/production/rejected-logs',
      providesTags: ['Production']
    }),
    getProjectProductionLogs: builder.query<any[], string>({
      query: (projectId) => `/production/project/${projectId}`,
      providesTags: ['Production']
    }),
    getDispatches: builder.query<any[], void>({
      query: () => '/dispatch',
      providesTags: ['Dispatch']
    }),
    createDispatch: builder.mutation<any, Partial<any>>({
      query: (body) => ({ url: '/dispatch', method: 'POST', body }),
      invalidatesTags: ['Dispatch', 'Project', 'ProductChat']
    }),
    getAttendance: builder.query<any[], void>({
      query: () => '/hr/attendance',
      providesTags: ['Attendance']
    }),
    getDashboardSummary: builder.query<any, { fy?: string, month?: number | string }>({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params.fy) queryParams.append('fy', params.fy);
        if (params.month !== undefined && params.month !== '') queryParams.append('month', String(params.month));
        return `/dashboard/summary?${queryParams.toString()}`;
      },
      providesTags: ['Project', 'Lead', 'Invoice', 'Production', 'CashBook', 'Maintenance']
    }),
    getProjectById: builder.query<any, string>({
      query: (id) => `/projects/${id}`,
      providesTags: ['Project']
    }),
    updateProject: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({
        url: `/projects/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Project', 'Production', 'ProductChat']
    }),
    deleteProject: builder.mutation<any, string>({
      query: (id) => ({
        url: `/projects/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Project', 'Production', 'ProductChat']
    }),
    getProjectMaterials: builder.query<any[], string>({
      query: (projectId) => `/projects/${projectId}/materials`,
      providesTags: (_result, _error, id) => [{ type: 'Project', id: `${id}_MATERIALS` }]
    }),
    deleteProjectMaterial: builder.mutation<any, { projectId: string; materialId: string }>({
      query: ({ projectId, materialId }) => ({ url: `/projects/${projectId}/materials/${materialId}`, method: 'DELETE' }),
      invalidatesTags: ['Project', 'Inventory']
    }),
    reserveProjectMaterial: builder.mutation<any, { projectId: string; data: any }>({
      query: ({ projectId, data }) => ({
        url: `/projects/${projectId}/materials`,
        method: 'POST',
        body: data
      }),
      invalidatesTags: (_result, _error, { projectId }) => [
        { type: 'Project', id: `${projectId}_MATERIALS` },
        'Inventory'
      ]
    }),
    getQuotationTerms: builder.query<any, void>({
      query: () => '/quotations/terms',
      providesTags: ['Quotation']
    }),
    addQuotationTerm: builder.mutation<any, { text: string }>({
      query: (body) => ({ url: '/quotations/terms', method: 'POST', body }),
      invalidatesTags: ['Quotation']
    }),
    createQuotation: builder.mutation<any, Partial<any>>({
      query: (body) => ({
        url: '/quotations',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Project', 'Production']
    }),
    updateQuotation: builder.mutation<any, { id: string; data: Partial<any> }>({
      query: ({ id, data }) => ({
        url: `/quotations/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Project', 'Production']
    }),
    updateMaterialLog: builder.mutation<any, { id: string; returnedQty: number; returnDate: string }>({
      query: ({ id, returnedQty, returnDate }) => ({ url: `/production/${id}/return`, method: 'PATCH', body: { returnedQty, returnDate } }),
      invalidatesTags: ['Production', 'Vendor']
    }),
    editProductionLog: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({ url: `/production/${id}`, method: 'PUT', body: data }),
      invalidatesTags: ['Production', 'Vendor']
    }),
    deleteProductionLog: builder.mutation<any, string>({
      query: (id) => ({ url: `/production/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Production', 'Vendor']
    }),
    addManualAttendance: builder.mutation<any, { userId: string, checkIn: string, checkOut?: string, date?: string }>({
      query: (data) => ({
        url: '/hr/attendance/manual',
        method: 'POST',
        body: data,
      }),
    }),
    getWasteMaterials: builder.query<any, { month?: string; year?: string }>({
      query: (params) => {
        let url = '/waste';
        if (params?.month && params?.year) {
          url += `?month=${params.month}&year=${params.year}`;
        }
        return url;
      },
      providesTags: ['Waste']
    }),
    getInventoryLogs: builder.query<any[], string>({
      query: (supplier) => `/inventory/logs/${encodeURIComponent(supplier)}`,
      providesTags: ['Inventory']
    }),
    // Packing Items
    getPackingItems: builder.query<any[], string>({
      query: (projectId) => `/packing-items/${projectId}`,
      providesTags: ['Dispatch']
    }),
    savePackingItems: builder.mutation<any, { projectId: string, items: any[] }>({
      query: ({ projectId, items }) => ({ url: `/packing-items/${projectId}`, method: 'POST', body: { items } }),
      invalidatesTags: ['Dispatch', 'Project', 'ProductChat']
    }),
    bulkUpdateSlabStages: builder.mutation<any, { slabIds: string[], requiredStages: string[] }>({
      query: (data) => ({
        url: '/slabs/bulk-stages',
        method: 'PATCH',
        body: data
      }),
      invalidatesTags: ['Project', 'Production', 'ProductChat']
    }),
    bulkDeleteSlabs: builder.mutation<any, { ids: string[] }>({
      query: (data) => ({
        url: '/slabs/bulk-delete',
        method: 'POST',
        body: data
      }),
      invalidatesTags: ['Project', 'Production', 'ProductChat']
    }),
    manualApprovePieces: builder.mutation<any, { projectId?: string, slabId?: string, pieceIds?: string[], stage?: string, approvals?: { pieceId: string, stage: string }[], remarks?: string }>({
      query: (data) => ({
        url: '/production/manual-approve-pieces',
        method: 'POST',
        body: data
      }),
      invalidatesTags: ['Production', 'Project', 'Dispatch', 'ProductChat']
    }),
    packBoxes: builder.mutation<any, { projectId?: string, slabId?: string, boxes: any[] }>({
      query: (data) => ({
        url: '/production/pack-boxes',
        method: 'POST',
        body: data
      }),
      invalidatesTags: ['Production', 'Project', 'Dispatch', 'ProductChat']
    }),
    dispatchBoxes: builder.mutation<any, { projectId?: string, slabId?: string, boxCodes?: string[], pieceIds?: string[], vehicleNumber?: string, driverName?: string, dispatchDate?: string, lrNumber?: string, remarks?: string }>({
      query: (data) => ({
        url: '/production/dispatch-boxes',
        method: 'POST',
        body: data
      }),
      invalidatesTags: ['Production', 'Project', 'Dispatch', 'ProductChat']
    }),
    replicateSlabTemplate: builder.mutation<any, { projectId: string, sourceSlabId: string, targetSlabIds?: string[], fromSlabNumber?: number, toSlabNumber?: number }>({
      query: (data) => ({
        url: '/slabs/replicate-template',
        method: 'POST',
        body: data
      }),
      invalidatesTags: ['Project', 'Production', 'ProductChat']
    }),
    getProjectProductionLogs: builder.query<any[], string>({
      query: (projectId) => `/production/project/${projectId}`,
      providesTags: ['Production']
    }),
    createMaterialLog: builder.mutation<any, Partial<any>>({
      query: (body) => ({ url: '/production/material-log', method: 'POST', body }),
      invalidatesTags: ['Production', 'Vendor', 'Project', 'Inventory', 'Stats']
    }),
    getPendingApprovals: builder.query<any[], void>({
      query: () => '/production/pending-approvals',
      providesTags: ['Production']
    }),
    approveMaterialLog: builder.mutation<any, { id: string, data: any }>({
      query: ({ id, data }) => ({ url: `/production/${id}/approve`, method: 'PATCH', body: data }),
      invalidatesTags: ['Production', 'Inventory', 'Project', 'Vendor']
    }),
    getApprovedLogs: builder.query<any[], void>({
      query: () => '/production/approved-logs',
      providesTags: ['Production']
    }),
    getActiveOutLogs: builder.query<any[], void>({
      query: () => '/production/active-out-logs',
      providesTags: ['Production']
    }),
    getRejectedLogs: builder.query<any[], void>({
      query: () => '/production/rejected-logs',
      providesTags: ['Production']
    }),
    updateReturnQty: builder.mutation<any, { id: string, returnedQty: number, returnDate: string }>({
      query: ({ id, returnedQty, returnDate }) => ({ url: `/production/${id}/return`, method: 'PATCH', body: { returnedQty, returnDate } }),
      invalidatesTags: ['Production', 'Vendor']
    }),
    // QUICK PRODUCT DIRECT ACTIONS
    quickCompletePiece: builder.mutation<any, { slabId: string; pieceId?: string; machineId?: string; driverName?: string; photoUrl?: string; stage?: string; remarks?: string }>({
      query: (body) => ({ url: '/production/quick-complete-piece', method: 'POST', body }),
      invalidatesTags: ['Production', 'Project', 'ProductChat']
    }),
    quickRevertPiece: builder.mutation<any, { slabId: string; pieceId?: string; stage?: string; revertAll?: boolean }>({
      query: (body) => ({ url: '/production/quick-revert-piece', method: 'POST', body }),
      invalidatesTags: ['Production', 'Project', 'ProductChat']
    }),
    quickEditPieceLog: builder.mutation<any, { slabId: string; pieceId?: string; machineId?: string; driverName?: string; photoUrl?: string; remarks?: string }>({
      query: (body) => ({ url: '/production/quick-edit-piece-log', method: 'PATCH', body }),
      invalidatesTags: ['Production', 'Project']
    }),
    getQuickPieceDetails: builder.query<any, string>({
      query: (slabId) => `/production/quick-piece-details/${slabId}`,
      providesTags: ['Production']
    }),

    // PRODUCT CHAT ENDPOINTS
    getProductChat: builder.query<{ messages: any[]; unreadCount: number }, string>({
      query: (slabId) => `/product-chat/${slabId}`,
      providesTags: ['ProductChat']
    }),
    sendProductChatMessage: builder.mutation<any, { slabId: string; projectId?: string; message: string; attachments?: string[] }>({
      query: ({ slabId, ...body }) => ({ url: `/product-chat/${slabId}`, method: 'POST', body }),
      invalidatesTags: ['ProductChat']
    }),
    markProductChatRead: builder.mutation<any, string>({
      query: (slabId) => ({ url: `/product-chat/read/${slabId}`, method: 'PATCH' }),
      invalidatesTags: ['ProductChat']
    }),
    getAdminChatAlerts: builder.query<{ totalUnread: number; alertsCount: number; alerts: any[] }, void>({
      query: () => '/product-chat/unread/admin-alerts',
      providesTags: ['ProductChat']
    }),
    getChatRoomsSummary: builder.query<{ totalUnread: number; roomsCount: number; completedCount?: number; rooms: any[]; completedRooms?: any[] }, void>({
      query: () => '/product-chat/rooms/summary',
      providesTags: ['ProductChat']
    }),

    // CASH BOOK ENDPOINTS
    getCashBook: builder.query<{ summary: any; transactions: any[] }, { startDate?: string; endDate?: string; month?: number | ''; year?: number | ''; category?: string; type?: string } | void>({
      query: (params) => {
        if (!params) return '/cash-book';
        const search = new URLSearchParams();
        if (params.startDate) search.append('startDate', params.startDate);
        if (params.endDate) search.append('endDate', params.endDate);
        if (params.month !== undefined && params.month !== '') search.append('month', String(params.month));
        if (params.year) search.append('year', String(params.year));
        if (params.category) search.append('category', params.category);
        if (params.type) search.append('type', params.type);
        const q = search.toString();
        return `/cash-book${q ? `?${q}` : ''}`;
      },
      providesTags: ['CashBook']
    }),
    createCashTransaction: builder.mutation<any, any>({
      query: (body) => ({ url: '/cash-book', method: 'POST', body }),
      invalidatesTags: ['CashBook']
    }),
    updateCashTransaction: builder.mutation<any, { id: string; [key: string]: any }>({
      query: ({ id, ...body }) => ({ url: `/cash-book/${id}`, method: 'PUT', body }),
      invalidatesTags: ['CashBook']
    }),
    deleteCashTransaction: builder.mutation<any, string>({
      query: (id) => ({ url: `/cash-book/${id}`, method: 'DELETE' }),
      invalidatesTags: ['CashBook', 'Maintenance']
    }),

    // MACHINE MAINTENANCE ENDPOINTS
    getMaintenances: builder.query<{ stats: any; maintenances: any[] }, { machineId?: string; paymentStatus?: string; category?: string; startDate?: string; endDate?: string } | void>({
      query: (params) => {
        if (!params) return '/maintenance';
        const search = new URLSearchParams();
        if (params.machineId) search.append('machineId', params.machineId);
        if (params.paymentStatus) search.append('paymentStatus', params.paymentStatus);
        if (params.category) search.append('category', params.category);
        if (params.startDate) search.append('startDate', params.startDate);
        if (params.endDate) search.append('endDate', params.endDate);
        const q = search.toString();
        return `/maintenance${q ? `?${q}` : ''}`;
      },
      providesTags: ['Maintenance']
    }),
    createMaintenance: builder.mutation<any, any>({
      query: (body) => ({ url: '/maintenance', method: 'POST', body }),
      invalidatesTags: ['Maintenance', 'CashBook', 'Machine']
    }),
    updateMaintenance: builder.mutation<any, { id: string; [key: string]: any }>({
      query: ({ id, ...body }) => ({ url: `/maintenance/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Maintenance', 'CashBook']
    }),
    deleteMaintenance: builder.mutation<any, string>({
      query: (id) => ({ url: `/maintenance/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Maintenance', 'CashBook']
    }),
    settleMaintenanceDue: builder.mutation<any, { id: string; paymentMode?: string; paymentDate?: string }>({
      query: ({ id, ...body }) => ({ url: `/maintenance/${id}/settle-dues`, method: 'POST', body }),
      invalidatesTags: ['Maintenance', 'CashBook']
    }),
  }),
});

export const {
  useGetWasteMaterialsQuery,
  useGetInventoryLogsQuery,
  useGetVendorsQuery,
  useGetVendorLedgerQuery,
  useCreateVendorMutation,
  useUpdateVendorMutation,
  useDeleteVendorMutation,
  useGetLeadsQuery,
  useCreateLeadMutation,
  useGetProjectsQuery,
  useCreateProjectMutation,
  useGetInvoicesQuery,
  useCreateInvoiceMutation,
  useGetDrawingsQuery,
  useAddDrawingMutation,
  useApproveDrawingMutation,
  useDeleteDrawingMutation,
  useUpdateDrawingMutation,
  useUploadFilesMutation,
  useGetInventoryQuery,
  useCreateInventoryMutation,
  useDeductInventoryMutation,
  useUpdateInventoryLogMutation,
  useDeleteInventoryLogMutation,
  useGetProductionLogsQuery,
  useCreateProductionLogMutation,
  useUpdateProductionLogMutation,
  useLoginMutation,
  useRegisterUserMutation,
  useGetMachinesQuery,
  useAddMachineMutation,
  useDeleteMachineMutation,
  useGetLiveFeedQuery,
  usePunchInMutation,
  usePunchOutMutation,
  useGetActiveSessionQuery,
  useMachineClockInMutation,
  useMachineClockOutMutation,
  useGetSlabsQuery,
  useGetAllSlabNamesQuery,
  useGetProjectHierarchyQuery,
  useGetAllPiecesQuery,
  useAddPiecesMutation,
  useCreateSlabMutation,
  useUpdateSlabMutation,
  useDeleteSlabMutation,
  useBulkUpdateSlabStagesMutation,
  useBulkDeleteSlabsMutation,
  useReplicateSlabTemplateMutation,
  useSyncSlabsMutation,
  useAddManualAttendanceMutation,
  useUpdatePieceMutation,
  useDeletePieceMutation,
  useCreatePieceLogMutation,
  useGetDailyMachineLogsQuery,
  useApproveMachineLogMutation,
  useRejectMachineLogMutation,
  useEditMachineLogMutation,
  useDeleteMachineLogMutation,
  useGetMachineLogsQuery,
  useGetWorkOrdersQuery,
  useGetDispatchesQuery,
  useCreateDispatchMutation,
  useGetAttendanceQuery,
  useGetStaffSalaryQuery,
  useGetStaffListQuery,
  useDeleteStaffMutation,
  useEditStaffMutation,
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  useGetUnitsQuery,
  useCreateUnitMutation,
  useDeleteUnitMutation,
  useGetDashboardSummaryQuery,
  useGetProjectByIdQuery,
  useUpdateProjectMutation,
  useGetProjectMaterialsQuery,
  useReserveProjectMaterialMutation,
  useDeleteProjectMaterialMutation,
  useGetQuotationTermsQuery,
  useAddQuotationTermMutation,
  useCreateQuotationMutation,
  useGetProjectProductionLogsQuery,
  useDeleteProjectMutation,
  useCreateMaterialLogMutation,
  useGetPendingApprovalsQuery,
  useApproveMaterialLogMutation,
  useGetApprovedLogsQuery,
  useGetActiveOutLogsQuery,
  useGetRejectedLogsQuery,
  useUpdateQuotationMutation,
  useUpdateMaterialLogMutation,
  useUpdateReturnQtyMutation,
  useDeleteProductionLogMutation,
  useEditProductionLogMutation,
  useGetPackingItemsQuery,
  useSavePackingItemsMutation,
  useGetItemLogsQuery,
  useManualApprovePiecesMutation,
  useBulkCreateSlabsMutation,
  useQuickCompletePieceMutation,
  useQuickRevertPieceMutation,
  useQuickEditPieceLogMutation,
  useGetQuickPieceDetailsQuery,
  useLazyGetQuickPieceDetailsQuery,
  useGetProductChatQuery,
  useSendProductChatMessageMutation,
  useMarkProductChatReadMutation,
  useGetAdminChatAlertsQuery,
  useGetChatRoomsSummaryQuery,
  usePackBoxesMutation,
  useDispatchBoxesMutation,
  useGetCashBookQuery,
  useCreateCashTransactionMutation,
  useUpdateCashTransactionMutation,
  useDeleteCashTransactionMutation,
  useGetMaintenancesQuery,
  useCreateMaintenanceMutation,
  useUpdateMaintenanceMutation,
  useDeleteMaintenanceMutation,
  useSettleMaintenanceDueMutation
} = apiSlice;
