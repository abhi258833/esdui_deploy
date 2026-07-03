import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

// Pages
import Index from "./pages/Index";
import Search from "./pages/Search";
import SearchAdvanced from "./pages/SearchAdvanced";
import Import from "./pages/Import";
import Collections from "./pages/Collections";
import Documents from "./pages/Documents";
import DocumentDetail from "./pages/DocumentDetail";
import Tasks from "./pages/Tasks";
import Billing from "./pages/Billing";
import Settings from "./pages/Settings";
import Login from "./pages/Login";
import Register from "./pages/Register";
import SignUp from "./pages/SignUp";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import NotFound from "./pages/NotFound";
import UserManagement from "./pages/UserManagement";
import GroupManagement from "./pages/GroupManagement";
import WorkflowManagement from "./pages/WorkflowManagement";
import ProcessMonitoring from "./pages/ProcessMonitoring";
import MetadataRegistry from "./pages/MetadataRegistry";
import CreateItem from "./pages/CreateItem";
import EditItem from "./pages/EditItem";
import EditCommunity from "./pages/EditCommunity";
import PDFViewerPage from "./pages/PDFViewerPage";
import Policies from "./pages/Policies";
import ResourcePolicy from "./pages/ResourcePolicy";
import CreateResourcePolicy from "./pages/CreateResourcePolicy";
import CreatePolicy from "./pages/CreatePolicy";
import AssignRole from "./pages/AssignRole";
import MyCart from "./pages/MyCart";
import Workflow from "./pages/Workflow";
import WorkflowTask from "./pages/WorkflowTask";
import AuditLogs from "./pages/AuditLogs";
import ItemReport from "./pages/ItemReport";
import UserReport from "./pages/UserReport";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signUp" element={<SignUp />} />
            <Route path="/register/:token" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/forgot/:token" element={<ResetPassword />} />

            {/* Protected routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Index />
                </ProtectedRoute>
              }
            />
            <Route
              path="/search"
              element={
                <ProtectedRoute>
                  <SearchAdvanced />
                </ProtectedRoute>
              }
            />
            <Route
              path="/import"
              element={
                <ProtectedRoute>
                  <Import />
                </ProtectedRoute>
              }
            />
            <Route
              path="/collections"
              element={
                <ProtectedRoute>
                  <Collections />
                </ProtectedRoute>
              }
            />
            <Route
              path="/documents"
              element={
                <ProtectedRoute>
                  <Documents />
                </ProtectedRoute>
              }
            />
            <Route
              path="/documents/:id"
              element={
                <ProtectedRoute>
                  <DocumentDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/documents/edit/:id"
              element={
                <ProtectedRoute>
                  <EditItem />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pdf/:id/:bitstreamId"
              element={
                <ProtectedRoute>
                  <PDFViewerPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/items/create"
              element={
                <ProtectedRoute>
                  <CreateItem />
                </ProtectedRoute>
              }
            />
            <Route
              path="/communities/edit"
              element={
                <ProtectedRoute adminOnly>
                  <EditCommunity />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tasks"
              element={
                <ProtectedRoute>
                  <Tasks />
                </ProtectedRoute>
              }
            />
            <Route
              path="/billing"
              element={
                <ProtectedRoute>
                  <Billing />
                </ProtectedRoute>
              }
            />
            <Route
              path="/users"
              element={
                <ProtectedRoute adminOnly>
                  <UserManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/groups"
              element={
                <ProtectedRoute adminOnly>
                  <GroupManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/workflow"
              element={
                <ProtectedRoute adminOnly>
                  <WorkflowManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/processes"
              element={
                <ProtectedRoute adminOnly>
                  <ProcessMonitoring />
                </ProtectedRoute>
              }
            />
            <Route
              path="/metadata"
              element={
                <ProtectedRoute adminOnly>
                  <MetadataRegistry />
                </ProtectedRoute>
              }
            />
            <Route
              path="/audit-logs"
              element={
                <ProtectedRoute adminOnly>
                  <AuditLogs />
                </ProtectedRoute>
              }
            />
            <Route
              path="/report/item"
              element={
                <ProtectedRoute adminOnly>
                  <ItemReport />
                </ProtectedRoute>
              }
            />
            <Route
              path="/report/user"
              element={
                <ProtectedRoute adminOnly>
                  <UserReport />
                </ProtectedRoute>
              }
            />
            <Route
              path="/policies/:id"
              element={
                <ProtectedRoute adminOnly>
                  <Policies />
                </ProtectedRoute>
              }
            />
            <Route
              path="/policies/collection/:id"
              element={
                <ProtectedRoute adminOnly>
                  <Policies />
                </ProtectedRoute>
              }
            />
            <Route
              path="/policies/community/:id"
              element={
                <ProtectedRoute adminOnly>
                  <Policies />
                </ProtectedRoute>
              }
            />
            <Route
              path="/policies/create/:uuid"
              element={
                <ProtectedRoute adminOnly>
                  <CreatePolicy />
                </ProtectedRoute>
              }
            />
            <Route
              path="/resource-policy/:id"
              element={
                <ProtectedRoute adminOnly>
                  <ResourcePolicy />
                </ProtectedRoute>
              }
            />
            <Route
              path="/resource-policy/create/:uuid"
              element={
                <ProtectedRoute adminOnly>
                  <CreateResourcePolicy />
                </ProtectedRoute>
              }
            />
            <Route
              path="/assignRole/:id"
              element={
                <ProtectedRoute adminOnly>
                  <AssignRole />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <Settings />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-cart"
              element={
                <ProtectedRoute>
                  <MyCart />
                </ProtectedRoute>
              }
            />
            <Route
              path="/workflowSearch"
              element={
                <ProtectedRoute>
                  <Workflow />
                </ProtectedRoute>
              }
            />
            <Route
              path="/supervision"
              element={
                <ProtectedRoute>
                  <Workflow />
                </ProtectedRoute>
              }
            />
            <Route
              path="/workflowTask"
              element={
                <ProtectedRoute>
                  <WorkflowTask />
                </ProtectedRoute>
              }
            />
            <Route
              path="/workflow-tasks"
              element={
                <ProtectedRoute>
                  <WorkflowTask />
                </ProtectedRoute>
              }
            />

            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
