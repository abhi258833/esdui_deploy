import { useEffect, useMemo, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Download, FileBarChart2, Filter, Loader2, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { PaginationControls } from "@/components/pagination/PaginationControls";
import { fetchItemReport } from "@/api/itemReportApi";

interface ReportRow {
  communityName: string;
  collectionName: string;
  itemId: string;
  itemName: string;
  metadata: Record<string, string[]>;
}

const PAGE_SIZE = 10;
const HIDDEN_COLUMNS = new Set([
  "dc.date.accessioned",
  "dc.identifier.uri",
  "dc.description.provenance",
]);

const isDateField = (field: string): boolean => {
  const normalized = field.toLowerCase();
  return (
    normalized.includes("date") ||
    normalized.includes("joiningdate") ||
    normalized.includes("dod") ||
    normalized.includes("created") ||
    normalized.includes("year")
  );
};

const toCsvCell = (value: string) => `"${value.replace(/"/g, '""')}"`;

const ItemReport = () => {
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [csvLoading, setCsvLoading] = useState(false);
  const [rows, setRows] = useState<ReportRow[]>([]);
  const [availableCollections, setAvailableCollections] = useState<string[]>([]);
  const [availableMetadata, setAvailableMetadata] = useState<string[]>([]);
  const [metadataColumns, setMetadataColumns] = useState<string[]>([]);

  const [selectedCollection, setSelectedCollection] = useState("all");
  const [selectedMetadata, setSelectedMetadata] = useState("all");
  const [metadataValue, setMetadataValue] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  const extractMetadataColumns = (data: ReportRow[]) => {
    const set = new Set<string>();
    data.forEach((item) => {
      Object.keys(item.metadata || {}).forEach((key) => {
        if (!HIDDEN_COLUMNS.has(key)) {
          set.add(key);
        }
      });
    });
    return Array.from(set);
  };

  const loadReport = async (targetPage = page) => {
    try {
      setLoading(true);
      const response = await fetchItemReport(targetPage - 1, PAGE_SIZE);

      const flattened: ReportRow[] = [];
      response.communities.forEach((community) => {
        community.collections.forEach((collection) => {
          collection.items.forEach((item) => {
            flattened.push({
              communityName: community.communityName,
              collectionName: collection.collectionName,
              itemId: item.itemId,
              itemName: item.itemName || "Untitled",
              metadata: item.metadata || {},
            });
          });
        });
      });

      setRows(flattened);
      setTotalPages(Math.max(1, response.page.totalPages || 1));
      setTotalElements(Number(response.page.totalElements || flattened.length));

      const collections = Array.from(new Set(flattened.map((r) => r.collectionName).filter(Boolean)));
      setAvailableCollections(collections);

      const columns = extractMetadataColumns(flattened);
      setAvailableMetadata(columns);
      setMetadataColumns(columns);
    } catch (error) {
      console.error("Failed to load item report:", error);
      toast({
        title: "Error",
        description: "Failed to load item report",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport(page);
  }, [page]);

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      const collectionMatch = selectedCollection === "all" || row.collectionName === selectedCollection;

      let metadataMatch = true;
      if (selectedMetadata !== "all") {
        const values = row.metadata[selectedMetadata] || [];
        const joined = values.join(" ").toLowerCase();

        if (metadataValue.trim()) {
          metadataMatch = joined.includes(metadataValue.trim().toLowerCase());
        }

        if (isDateField(selectedMetadata) && (startDate || endDate)) {
          const dateValue = values[0] ? new Date(values[0]) : null;
          if (!dateValue || Number.isNaN(dateValue.getTime())) {
            metadataMatch = false;
          } else {
            if (startDate) {
              const start = new Date(startDate);
              if (dateValue < start) metadataMatch = false;
            }
            if (endDate) {
              const end = new Date(endDate);
              end.setHours(23, 59, 59, 999);
              if (dateValue > end) metadataMatch = false;
            }
          }
        }
      }

      return collectionMatch && metadataMatch;
    });
  }, [rows, selectedCollection, selectedMetadata, metadataValue, startDate, endDate]);

  const handleApplyFilters = () => {
    if (startDate && endDate && startDate > endDate) {
      toast({
        title: "Invalid date range",
        description: "Start date must be before end date",
        variant: "destructive",
      });
      return;
    }
    setPage(1);
  };

  const handleReset = () => {
    setSelectedCollection("all");
    setSelectedMetadata("all");
    setMetadataValue("");
    setStartDate("");
    setEndDate("");
    setMetadataColumns(availableMetadata);
    setPage(1);
  };

  const downloadCsv = async () => {
    try {
      setCsvLoading(true);
      const dynamicColumns = metadataColumns;
      const header = ["Community", "Collection", "Item ID", "Item Name", ...dynamicColumns];

      const csvRows = [header.map(toCsvCell).join(",")];

      filteredRows.forEach((row) => {
        const base = [row.communityName, row.collectionName, row.itemId, row.itemName];
        const metadataPart = dynamicColumns.map((key) => (row.metadata[key] || []).join("; "));
        csvRows.push([...base, ...metadataPart].map((v) => toCsvCell(v || "")).join(","));
      });

      const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "item_report.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } finally {
      setCsvLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <FileBarChart2 className="h-6 w-6" />
              Item Report
            </h1>
            <p className="text-muted-foreground mt-1">View item metadata and export report as CSV</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => loadReport(page)}>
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
            <CardTitle className="text-base flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
              <Select value={selectedCollection} onValueChange={setSelectedCollection}>
                <SelectTrigger>
                  <SelectValue placeholder="Collection" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Collections</SelectItem>
                  {availableCollections.map((collection) => (
                    <SelectItem key={collection} value={collection}>
                      {collection}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedMetadata} onValueChange={setSelectedMetadata}>
                <SelectTrigger>
                  <SelectValue placeholder="Metadata field" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Metadata</SelectItem>
                  {availableMetadata.map((metadata) => (
                    <SelectItem key={metadata} value={metadata}>
                      {metadata}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Input
                placeholder="Metadata value"
                value={metadataValue}
                onChange={(e) => setMetadataValue(e.target.value)}
                disabled={selectedMetadata === "all"}
              />

              {selectedMetadata !== "all" && isDateField(selectedMetadata) ? (
                <>
                  <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                  <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                </>
              ) : (
                <>
                  <div />
                  <div />
                </>
              )}
            </div>
            <div className="flex items-center gap-2 mt-4">
              <Button onClick={handleApplyFilters}>Apply Filters</Button>
              <Button variant="outline" onClick={handleReset}>Reset</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Community</TableHead>
                  <TableHead>Collection</TableHead>
                  <TableHead>Item ID</TableHead>
                  <TableHead>Item Name</TableHead>
                  {metadataColumns.map((column) => (
                    <TableHead key={column}>{column.replace(/^dc\./, "")}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4 + metadataColumns.length} className="text-center py-10">
                      <div className="inline-flex items-center gap-2 text-muted-foreground">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading item report...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4 + metadataColumns.length} className="text-center py-10 text-muted-foreground">
                      No items found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRows.map((row) => (
                    <TableRow key={`${row.collectionName}-${row.itemId}`}>
                      <TableCell>{row.communityName}</TableCell>
                      <TableCell>{row.collectionName}</TableCell>
                      <TableCell className="font-mono text-xs">{row.itemId}</TableCell>
                      <TableCell>{row.itemName}</TableCell>
                      {metadataColumns.map((column) => (
                        <TableCell key={`${row.itemId}-${column}`} className="max-w-[280px] break-words text-sm">
                          {(row.metadata[column] || []).join("; ") || "-"}
                        </TableCell>
                      ))}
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

export default ItemReport;
