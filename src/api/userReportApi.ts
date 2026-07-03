import axiosInstance from "@/api/axiosInstance";
import { siteConfig } from "@/config/siteConfig";

export interface UserReportUser {
  id: string;
  email: string;
  metadata: Record<string, Array<{ value: string }>>;
  groupsHref?: string;
}

export interface UserReportPageResponse {
  users: UserReportUser[];
  page: {
    size: number;
    totalElements: number;
    totalPages: number;
    number: number;
  };
}

const toRelativeUrl = (href: string): string => {
  if (href.startsWith(siteConfig.apiEndpoint)) {
    return href.replace(siteConfig.apiEndpoint, "");
  }
  if (href.startsWith("/server/")) {
    return href.replace("/server", "");
  }
  return href;
};

export const fetchUserReportPage = async (
  page = 0,
  size = 10,
  query = "",
): Promise<UserReportPageResponse> => {
  const response = await axiosInstance.get(
    `/api/eperson/epersons/search/byMetadata?page=${page}&size=${size}&query=${encodeURIComponent(query)}`,
  );

  const users = response.data?._embedded?.epersons || [];
  const pageData = response.data?.page || {};

  return {
    users: users.map((user: any) => ({
      id: user.id,
      email: user.email,
      metadata: user.metadata || {},
      groupsHref: user?._links?.groups?.href,
    })),
    page: {
      size: Number(pageData.size ?? size),
      totalElements: Number(pageData.totalElements ?? 0),
      totalPages: Number(pageData.totalPages ?? 1),
      number: Number(pageData.number ?? page),
    },
  };
};

export const fetchGroupNamesForUser = async (groupsHref?: string): Promise<string[]> => {
  if (!groupsHref) return [];

  try {
    const response = await axiosInstance.get(toRelativeUrl(groupsHref));
    const groups = response.data?._embedded?.groups || [];

    return groups.map((group: any) => {
      return (
        group?.metadata?.["dc.title"]?.[0]?.value ||
        group?.name ||
        "Unnamed Group"
      );
    });
  } catch (error) {
    console.error("Failed to fetch groups for user:", error);
    return [];
  }
};
