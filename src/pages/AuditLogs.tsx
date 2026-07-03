import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PaginationControls } from "@/components/pagination/PaginationControls";
import { useToast } from "@/hooks/use-toast";
import { Clock3, Download, FileClock, Filter, Loader2, RefreshCw, Tag } from "lucide-react";
import {
  AuditDTO,
  AuditFilters,
  exportAuditLogsExcel,
  fetchAuditLogs,
} from "@/api/auditApi";

const PAGE_SIZE = 10;

const AuditLogs = () => {
  const { toast } = useToast();

  const [filters, setFilters] = useState<AuditFilters>({
    userInput: "",
    entityName: "",
    operation: "",
    startDate: "",
    endDate: "",
  });
  const [rows, setRows] = useState<AuditDTO[]>([]);

  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  const loadLogs = async (targetPage = page, currentFilters = filters) => {
    try {
      setLoading(true);
      const response = await fetchAuditLogs(currentFilters, targetPage - 1, PAGE_SIZE);
      setRows(response.content);
      setTotalPages(Math.max(1, response.totalPages || 1));
      setTotalElements(response.totalElements || 0);
    } catch (error) {
      console.error("Failed to load audit logs:", error);
      toast({
        title: "Error",
        description: "Failed to load audit logs",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs(page, filters);
  }, [page]);

  const handleApplyFilters = () => {
    if (filters.startDate && filters.endDate && filters.startDate > filters.endDate) {
      toast({
        title: "Invalid date range",
        description: "Start date must be before end date",
        variant: "destructive",
      });
      return;
    }

    setPage(1);
    loadLogs(1, filters);
  };

  const handleResetFilters = () => {
    const resetFilters: AuditFilters = {
      userInput: "",
      entityName: "",
      operation: "",
      startDate: "",
      endDate: "",
    };
    setFilters(resetFilters);
    setPage(1);
    loadLogs(1, resetFilters);
  };

  const handleExport = async () => {
    try {
      setExporting(true);
      await exportAuditLogsExcel(filters);
      toast({
        title: "Success",
        description: "Audit log export downloaded",
      });
    } catch (error) {
      console.error("Failed to export audit logs:", error);
      toast({
        title: "Export failed",
        description: "Could not download audit log export",
        variant: "destructive",
      });
    } finally {
      setExporting(false);
    }
  };

  const getOperationBadgeClass = (operation: string | null) => {
    const op = (operation || "").toUpperCase();
    switch (op) {
      case "LOGIN":
        return "bg-emerald-100 text-emerald-700 border-emerald-200";
      case "CREATE":
        return "bg-green-100 text-green-800 border-green-200";
      case "UPDATE":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "DELETE":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  const getActionLabel = (operation: string | null) => {
    if (!operation) return "unknown";
    return operation.toLowerCase();
  };

  const getDisplayUser = (row: AuditDTO) => {
    if (row.userEmail) {
      const localPart = row.userEmail.split("@")[0] || row.userEmail;
      return localPart
        .split(/[._-]+/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
    }
    return row.userId || "System User";
  };

  const getAvatarLetter = (row: AuditDTO) => {
    const value = getDisplayUser(row);
    return value.charAt(0).toUpperCase();
  };

  const formatTimestamp = (value: string) => {
    const date = new Date(value);
    const day = date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    const time = date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const suffix = date.toLocaleTimeString("en-US", { hour: "2-digit", hour12: true }).toLowerCase().includes("pm")
      ? "pm"
      : "am";
    return { day, time, suffix };
  };

  const getEntityText = (row: AuditDTO) => {
    const name = row.entityName || "Entity";
    const id = row.entityId ? `#${row.entityId}` : "";
    return `${name} ${id}`.trim();
  };

  const getSummaryText = (row: AuditDTO) => row.newValue || row.oldValue || "-";

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <FileClock className="h-6 w-6" />
              Audit Logs
            </h1>
            <p className="text-muted-foreground mt-1">Track system activity and data changes</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => loadLogs(page, filters)}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
            <Button onClick={handleExport} disabled={exporting}>
              {exporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
              Export Excel
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
              <Input
                placeholder="User ID or email"
                value={filters.userInput || ""}
                onChange={(e) => setFilters((prev) => ({ ...prev, userInput: e.target.value }))}
              />
              <Input
                placeholder="Entity name"
                value={filters.entityName || ""}
                onChange={(e) => setFilters((prev) => ({ ...prev, entityName: e.target.value }))}
              />
              <Select
                value={filters.operation || "all"}
                onValueChange={(value) =>
                  setFilters((prev) => ({ ...prev, operation: value === "all" ? "" : value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Operation" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All operations</SelectItem>
                  <SelectItem value="CREATE">CREATE</SelectItem>
                  <SelectItem value="UPDATE">UPDATE</SelectItem>
                  <SelectItem value="DELETE">DELETE</SelectItem>
                </SelectContent>
              </Select>
              <Input
                type="date"
                value={filters.startDate || ""}
                onChange={(e) => setFilters((prev) => ({ ...prev, startDate: e.target.value }))}
              />
              <Input
                type="date"
                value={filters.endDate || ""}
                onChange={(e) => setFilters((prev) => ({ ...prev, endDate: e.target.value }))}
              />
            </div>
            <div className="flex items-center gap-2 mt-4">
              <Button onClick={handleApplyFilters}>Apply Filters</Button>
              <Button variant="outline" onClick={handleResetFilters}>Reset</Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/80 shadow-sm">
          <CardContent className="pt-6">
            <Table className="min-w-[980px]">
              <TableHeader>
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                  <TableHead className="uppercase tracking-wider text-xs text-slate-500 font-semibold">Time</TableHead>
                  <TableHead className="uppercase tracking-wider text-xs text-slate-500 font-semibold">User</TableHead>
                  <TableHead className="uppercase tracking-wider text-xs text-slate-500 font-semibold">Action</TableHead>
                  <TableHead className="uppercase tracking-wider text-xs text-slate-500 font-semibold">Entity</TableHead>
                  <TableHead className="uppercase tracking-wider text-xs text-slate-500 font-semibold">Summary</TableHead>
                  <TableHead className="uppercase tracking-wider text-xs text-slate-500 font-semibold">IP</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10">
                      <div className="inline-flex items-center gap-2 text-muted-foreground">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading audit logs...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                      No audit logs found for the selected filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((row) => {
                    const ts = row.timestamp ? formatTimestamp(row.timestamp) : null;
                    return (
                    <TableRow key={row.id} className="h-[108px]">
                      <TableCell>
                        {ts ? (
                          <div className="flex items-center gap-2 text-slate-600">
                            <Clock3 className="h-4 w-4 text-slate-400" />
                            <div className="leading-tight">
                              <p className="font-semibold text-[13px] text-slate-700">{ts.day}</p>
                              <p className="text-xs text-slate-500">{ts.time}</p>
                              <p className="text-xs text-slate-400">{ts.suffix}</p>
                            </div>
                          </div>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-400 via-fuchsia-500 to-violet-600 flex items-center justify-center text-white font-semibold">
                            {getAvatarLetter(row)}
                          </div>
                          <span className="font-semibold text-slate-800 text-base leading-none">{getDisplayUser(row)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`rounded-full px-4 py-1.5 text-sm font-semibold border ${getOperationBadgeClass(row.operation)}`}>
                          {getActionLabel(row.operation)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-slate-600 text-base">
                          <Tag className="h-4 w-4 text-slate-400" />
                          <span>{getEntityText(row)}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-slate-400 text-sm max-w-[260px] truncate">{getSummaryText(row)}</TableCell>
                      <TableCell className="font-mono text-base text-slate-400">{row.ipAddress || "-"}</TableCell>
                    </TableRow>
                  )})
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

export default AuditLogs;
