/**
 * Import Page
 * Supports batch import with ZIP files containing documents
 * Per User Manual: Batch import with ZIP files
 */

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, X, Check, AlertCircle, Archive, Loader2, Info } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { fetchCollections, Collection } from "@/api/collectionApi";
import { uploadBatchImport } from "@/api/processApi";

interface BatchImportState {
  zipFile: File | null;
  collection: string;
  validateOnly: boolean;
  sendToWorkflow: boolean;
  status: "idle" | "uploading" | "started" | "error";
  processId: number | null;
  error?: string;
}

const Import = () => {
  const [collections, setCollections] = useState<Collection[]>([]);
  const { toast } = useToast();
  const navigate = useNavigate();

  // Batch import state
  const [batchState, setBatchState] = useState<BatchImportState>({
    zipFile: null,
    collection: "",
    validateOnly: false,
    sendToWorkflow: false,
    status: "idle",
    processId: null,
  });

  useEffect(() => {
    loadCollections();
  }, []);

  const loadCollections = async () => {
    try {
      const result = await fetchCollections(0, 100);
      setCollections(result.collections);
    } catch (error) {
      console.error("Failed to load collections:", error);
    }
  };

  // Batch import handlers
  const handleZipSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setBatchState(prev => ({ ...prev, zipFile: e.target.files![0] }));
    }
  };

  const handleBatchImport = async () => {
    if (!batchState.zipFile || !batchState.collection) {
      toast({
        title: "Missing required files",
        description: "Please select a ZIP file and target collection",
        variant: "destructive",
      });
      return;
    }

    setBatchState(prev => ({ ...prev, status: "uploading" }));

    try {
      const process = await uploadBatchImport(
        batchState.zipFile, 
        batchState.collection,
        {
          validate: batchState.validateOnly,
          workflow: batchState.sendToWorkflow,
        }
      );
      
      setBatchState(prev => ({
        ...prev,
        status: "started",
        processId: process.processId,
      }));

      let description = `Process #${process.processId} started in background. You can track progress on the Processes page.`;
      if (batchState.validateOnly) {
        description = `Validation process #${process.processId} started! Check Processes page for results.`;
      } else if (batchState.sendToWorkflow) {
        description = `Process #${process.processId} started. Items will be sent to workflow queue for review.`;
      }

      toast({
        title: batchState.validateOnly ? "Validation Started" : "Import Started",
        description,
      });

    } catch (error: any) {
      setBatchState(prev => ({
        ...prev,
        status: "error",
        error: error.message || "Failed to start import",
      }));
      toast({
        title: "Import Failed",
        description: error.message || "Failed to start batch import",
        variant: "destructive",
      });
    }
  };

  const resetBatchImport = () => {
    setBatchState({
      zipFile: null,
      collection: "",
      validateOnly: false,
      sendToWorkflow: false,
      status: "idle",
      processId: null,
    });
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">Import Documents</h1>
          <p className="text-muted-foreground mt-1">
            Upload documents in batch using ZIP files
          </p>
        </div>

        {/* Batch Import Section */}
        <div className="bg-card rounded-xl border border-border p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">Batch Import</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Upload multiple items at once using a ZIP file containing your documents.
            The system will process each file and create items in the selected collection.
          </p>

          {batchState.status === "idle" && (
            <div className="space-y-6">
              {/* Collection Selection */}
              <div className="space-y-2">
                <Label>Target Collection *</Label>
                <Select
                  value={batchState.collection}
                  onValueChange={(value) => setBatchState(prev => ({ ...prev, collection: value }))}
                >
                  <SelectTrigger className="max-w-md">
                    <SelectValue placeholder="Select collection" />
                  </SelectTrigger>
                  <SelectContent>
                    {collections.map((col) => (
                      <SelectItem key={col.id} value={col.id}>
                        {col.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* ZIP File */}
              <div className="space-y-2">
                <Label>ZIP File with Documents *</Label>
                <div className={cn(
                  "border-2 border-dashed rounded-lg p-4 transition-colors",
                  batchState.zipFile ? "border-primary bg-primary/5" : "border-border"
                )}>
                  {batchState.zipFile ? (
                    <div className="flex items-center gap-3">
                      <Archive className="w-8 h-8 text-primary" />
                      <div className="flex-1">
                        <p className="font-medium">{batchState.zipFile.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {(batchState.zipFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setBatchState(prev => ({ ...prev, zipFile: null }))}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <label className="flex items-center justify-center gap-2 cursor-pointer">
                      <Archive className="w-6 h-6 text-muted-foreground" />
                      <span className="text-muted-foreground">Select ZIP file containing documents</span>
                      <input
                        type="file"
                        accept=".zip"
                        onChange={handleZipSelect}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              {/* Import Options */}
              <div className="space-y-4 border-t pt-4">
                <h3 className="font-medium text-foreground">Import Options</h3>
                
                <div className="flex items-start space-x-3">
                  <Checkbox
                    id="validate-only"
                    checked={batchState.validateOnly}
                    onCheckedChange={(checked) =>
                      setBatchState(prev => ({ ...prev, validateOnly: checked as boolean }))
                    }
                  />
                  <div className="grid gap-1.5 leading-none">
                    <label
                      htmlFor="validate-only"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      Validate only (test without importing)
                    </label>
                    <p className="text-sm text-muted-foreground">
                      Check the SAF package for errors without actually importing items
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Checkbox
                    id="send-workflow"
                    checked={batchState.sendToWorkflow}
                    disabled={batchState.validateOnly}
                    onCheckedChange={(checked) =>
                      setBatchState(prev => ({ ...prev, sendToWorkflow: checked as boolean }))
                    }
                  />
                  <div className="grid gap-1.5 leading-none">
                    <label
                      htmlFor="send-workflow"
                      className={cn(
                        "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer",
                        batchState.validateOnly && "opacity-50"
                      )}
                    >
                      Send to workflow (requires review before publication)
                    </label>
                    <p className="text-sm text-muted-foreground">
                      Items will be placed in the workflow queue for review and approval
                    </p>
                  </div>
                </div>
              </div>

              {/* Info Alerts */}
              {batchState.validateOnly && (
                <Alert className="border-blue-200 bg-blue-50">
                  <Info className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-blue-900">
                    <strong>Validation mode:</strong> The SAF package will be checked for errors but no items will be imported. 
                    Review the process output to see validation results.
                  </AlertDescription>
                </Alert>
              )}

              {batchState.sendToWorkflow && !batchState.validateOnly && (
                <Alert className="border-orange-200 bg-orange-50">
                  <Info className="h-4 w-4 text-orange-600" />
                  <AlertDescription className="text-orange-900">
                    <strong>Workflow mode:</strong> Items will be sent to the workflow queue and require approval before publication. 
                    Navigate to the Workflow page to review and approve items.
                  </AlertDescription>
                </Alert>
              )}

              <Button
                onClick={handleBatchImport}
                disabled={!batchState.zipFile || !batchState.collection}
                className="mt-4"
              >
                <Upload className="w-4 h-4 mr-2" />
                {batchState.validateOnly ? "Validate Package" : "Start Batch Import"}
              </Button>
            </div>
          )}

          {/* Uploading State (Spinner Loader) */}
          {batchState.status === "uploading" && (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
              <div className="text-center">
                <p className="text-base font-semibold text-foreground">Uploading ZIP file...</p>
                <p className="text-sm text-muted-foreground mt-1">Please wait while your archive is being uploaded to the server.</p>
              </div>
            </div>
          )}

          {/* Started State */}
          {batchState.status === "started" && (
            <div className="space-y-6">
              <div className="flex items-center gap-4 text-green-600 bg-green-50 dark:bg-green-950/20 p-5 rounded-lg border border-green-200 dark:border-green-800">
                <Check className="w-8 h-8 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-lg">Batch Import Initiated!</p>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    Process #{batchState.processId} has started executing in the background. You can track item processing progress and logs anytime on the Processes page.
                  </p>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button onClick={() => navigate("/processes")} className="bg-primary hover:bg-primary/90">
                  Track in Processes Page
                </Button>
                <Button variant="outline" onClick={resetBatchImport}>
                  Upload Another ZIP
                </Button>
              </div>
            </div>
          )}

          {/* Error State */}
          {batchState.status === "error" && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 text-destructive">
                <AlertCircle className="w-8 h-8" />
                <div>
                  <p className="font-semibold">Import Failed</p>
                  <p className="text-sm">{batchState.error}</p>
                </div>
              </div>
              <Button onClick={resetBatchImport}>
                Try Again
              </Button>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default Import;
