import axiosInstance from "@/api/axiosInstance";

export interface ItemReportItem {
  itemId: string;
  itemName?: string;
  metadata: Record<string, string[]>;
}

export interface ItemReportCollection {
  collectionId: string;
  collectionName: string;
  items: ItemReportItem[];
}

export interface ItemReportCommunity {
  communityId: string;
  communityName: string;
  collections: ItemReportCollection[];
}

export interface ItemReportResponse {
  communities: ItemReportCommunity[];
  page: {
    size: number;
    totalElements: number;
    totalPages: number;
    number: number;
  };
}

const normalizeMetadata = (metadata: any): Record<string, string[]> => {
  if (!metadata || typeof metadata !== "object") return {};

  return Object.entries(metadata).reduce<Record<string, string[]>>((acc, [key, value]) => {
    if (Array.isArray(value)) {
      acc[key] = value
        .map((v) => (typeof v === "string" ? v : v?.value))
        .filter((v): v is string => Boolean(v));
    } else if (typeof value === "string") {
      acc[key] = [value];
    } else {
      acc[key] = [];
    }
    return acc;
  }, {});
};

const normalizeResponse = (payload: any): ItemReportCommunity[] => {
  const source = Array.isArray(payload)
    ? payload
    : payload?.data && Array.isArray(payload.data)
      ? payload.data
      : payload?.communities && Array.isArray(payload.communities)
        ? payload.communities
        : [];

  return source.map((community: any) => ({
    communityId: community.communityId || community.id || community.uuid || "",
    communityName: community.communityName || community.name || "Unknown Community",
    collections: (community.collections || []).map((collection: any) => ({
      collectionId: collection.collectionId || collection.id || collection.uuid || "",
      collectionName: collection.collectionName || collection.name || "Unknown Collection",
      items: (collection.items || []).map((item: any) => ({
        itemId: item.itemId || item.id || item.uuid || "",
        itemName: item.itemName || item.name || "Untitled",
        metadata: normalizeMetadata(item.metadata),
      })),
    })),
  }));
};

export const fetchItemReport = async (page = 0, size = 10): Promise<ItemReportResponse> => {
  const response = await axiosInstance.get(`/api/report/community?page=${page}&size=${size}`);
  const data = response.data || {};

  const communities = normalizeResponse(data);
  const pageData = data.page || {};

  return {
    communities,
    page: {
      size: Number(pageData.size ?? size),
      totalElements: Number(pageData.totalElements ?? communities.length),
      totalPages: Number(pageData.totalPages ?? 1),
      number: Number(pageData.number ?? page),
    },
  };
};
