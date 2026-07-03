import { useEffect, useMemo, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Download, Loader2, RefreshCw, Search, UserRound } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { PaginationControls } from "@/components/pagination/PaginationControls";
import {
  UserReportUser,
  fetchGroupNamesForUser,
  fetchUserReportPage,
} from "@/api/userReportApi";

interface UserRow {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  groups: string[];
  groupsHref?: string;
}

const PAGE_SIZE = 10;

const toCsvCell = (value: string) => `"${value.replace(/"/g, '""')}"`;

const getFirstName = (user: UserReportUser) => user.metadata?.["eperson.firstname"]?.[0]?.value || "";
const getLastName = (user: UserReportUser) => user.metadata?.["eperson.lastname"]?.[0]?.value || "";

const UserReport = () => {
  const { toast } = useToast();

  const [query, setQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");

  const [loading, setLoading] = useState(true);
  const [csvLoading, setCsvLoading] = useState(false);
  const [rows, setRows] = useState<UserRow[]>([]);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  const loadPage = async (targetPage = page, currentQuery = query) => {
    try {
      setLoading(true);
      const response = await fetchUserReportPage(targetPage - 1, PAGE_SIZE, currentQuery);

      const users = response.users;
      const groupResults = await Promise.all(users.map((u) => fetchGroupNamesForUser(u.groupsHref)));

      const mapped: UserRow[] = users.map((u, idx) => ({
        id: u.id,
        firstName: getFirstName(u),
        lastName: getLastName(u),
        email: u.email,
        groups: groupResults[idx] || [],
        groupsHref: u.groupsHref,
      }));

      setRows(mapped);
      setTotalPages(Math.max(1, response.page.totalPages || 1));
      setTotalElements(response.page.totalElements || 0);
    } catch (error) {
      console.error("Failed to load user report:", error);
      toast({
        title: "Error",
        description: "Failed to load user report",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPage(page, query);
  }, [page]);

  const handleSearch = () => {
    setQuery(searchInput.trim());
    setPage(1);
    loadPage(1, searchInput.trim());
  };

  const handleReset = () => {
    setSearchInput("");
    setQuery("");
    setPage(1);
    loadPage(1, "");
  };

  const fetchAllUsersWithGroups = async (currentQuery: string): Promise<UserRow[]> => {
    const first = await fetchUserReportPage(0, PAGE_SIZE, currentQuery);
    const pages = first.page.totalPages || 1;

    const allUsers: UserReportUser[] = [...first.users];
    for (let p = 1; p < pages; p += 1) {
      const next = await fetchUserReportPage(p, PAGE_SIZE, currentQuery);
      allUsers.push(...next.users);
    }

    const groupResults = await Promise.all(allUsers.map((u) => fetchGroupNamesForUser(u.groupsHref)));
    return allUsers.map((u, idx) => ({
      id: u.id,
      firstName: getFirstName(u),
      lastName: getLastName(u),
      email: u.email,
      groups: groupResults[idx] || [],
      groupsHref: u.groupsHref,
    }));
  };

  const downloadCsv = async () => {
    try {
      setCsvLoading(true);
      const allRows = await fetchAllUsersWithGroups(query);

      const header = ["First Name", "Last Name", "Email", "Groups"];
      const csvRows = [header.map(toCsvCell).join(",")];

      allRows.forEach((row) => {
        csvRows.push(
          [row.firstName, row.lastName, row.email, row.groups.join("; ")]
            .map((value) => toCsvCell(value || ""))
            .join(","),
        );
      });

      const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "user_list.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to export user report CSV:", error);
      toast({
        title: "Export failed",
        description: "Could not download user CSV",
        variant: "destructive",
      });
    } finally {
      setCsvLoading(false);
    }
  };

  const data = useMemo(() => rows, [rows]);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <UserRound className="h-6 w-6" />
              User Report
            </h1>
            <p className="text-muted-foreground mt-1">View users and their group memberships</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => loadPage(page, query)}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
            <Button onClick={downloadCsv} disabled={csvLoading}>
              {csvLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
              Download CSV
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Search Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  className="pl-9"
                  placeholder="Search users by metadata"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSearch();
                  }}
                />
              </div>
              <Button onClick={handleSearch}>Search</Button>
              <Button variant="outline" onClick={handleReset}>Reset</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>First Name</TableHead>
                  <TableHead>Last Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Groups</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-10">
                      <div className="inline-flex items-center gap-2 text-muted-foreground">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading users...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : data.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-10 text-muted-foreground">
                      No users found.
                    </TableCell>
                  </TableRow>
                ) : (
                  data.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{row.firstName || "-"}</TableCell>
                      <TableCell>{row.lastName || "-"}</TableCell>
                      <TableCell>{row.email}</TableCell>
                      <TableCell className="max-w-[420px] break-words">{row.groups.join(", ") || "-"}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>

            <div className="mt-4">
              <PaginationControls
                currentPage={page}
                totalPages={totalPages}
                pageSize={PAGE_SIZE}
                totalElements={totalElements}
                onPageChange={setPage}
                onPageSizeChange={() => undefined}
                pageSizeOptions={[PAGE_SIZE]}
                loading={loading}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default UserReport;
