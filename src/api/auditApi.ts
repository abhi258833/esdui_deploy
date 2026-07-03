import axiosInstance from "@/api/axiosInstance";

export interface AuditDTO {
  id: string;
  userId: string | null;
  userEmail: string | null;
  operation: string | null;
  entityName: string | null;
  entityId: string | null;
  oldValue: string | null;
  newValue: string | null;
  timestamp: string;
  ipAddress: string | null;
}

export interface AuditListResponse {
  content: AuditDTO[];
  totalPages: number;
  totalElements: number;
  number: number;
}

export interface AuditFilters {
  userInput?: string;
  entityName?: string;
  operation?: string;
  startDate?: string;
  endDate?: string;
}

const buildAuditParams = (
  filters: AuditFilters,
  page?: number,
  size?: number,
): URLSearchParams => {
  const params = new URLSearchParams();

  if (typeof page === "number") params.set("page", String(page));
  if (typeof size === "number") params.set("size", String(size));

  if (filters.userInput?.trim()) {
    const value = filters.userInput.trim();
    if (value.includes("@")) {
      params.set("userEmail", value);
    } else {
      params.set("userId", value);
    }
  }

  if (filters.entityName?.trim()) params.set("entityName", filters.entityName.trim());
  if (filters.operation?.trim()) params.set("operation", filters.operation.trim());
  if (filters.startDate) params.set("from", `${filters.startDate}T00:00:00Z`);
  if (filters.endDate) params.set("to", `${filters.endDate}T23:59:59Z`);

  return params;
};

export const fetchAuditLogs = async (
  filters: AuditFilters,
  page: number,
  size: number,
): Promise<AuditListResponse> => {
  const params = buildAuditParams(filters, page, size);
  const response = await axiosInstance.get(`/api/audits?${params.toString()}`);

  const data = response.data || {};
  const content: AuditDTO[] = data.content || data._embedded?.audits || [];
  const pageData = data.page || {};

  return {
    content,
    totalPages: Number(data.totalPages ?? pageData.totalPages ?? 1),
    totalElements: Number(data.totalElements ?? pageData.totalElements ?? content.length ?? 0),
    number: Number(data.number ?? pageData.number ?? page ?? 0),
  };
};

export const exportAuditLogsExcel = async (filters: AuditFilters): Promise<void> => {
  const params = buildAuditParams(filters);
  const response = await axiosInstance.get(`/api/audits/exportExcel?${params.toString()}`, {
    responseType: "blob",
  });

  const blob = new Blob([response.data], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "audit-log.xlsx";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};
