import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/dashboard" element={<Index />} />
          <Route path="/registration" element={<Index />} />
          <Route path="/queue" element={<Index />} />
          <Route path="/doctors" element={<Index />} />
          <Route path="/vitals" element={<Index />} />
          <Route path="/consultation" element={<Index />} />
          <Route path="/lab" element={<Index />} />
          <Route path="/pharmacy" element={<Index />} />
          <Route path="/radiology" element={<Index />} />
          <Route path="/billing" element={<Index />} />
          <Route path="/departments" element={<Index />} />
          <Route path="/departments/:slug" element={<Index />} />
          <Route path="/settings" element={<Index />} />
          {/* OPD Routes */}
          <Route path="/opd-general" element={<Index />} />
          <Route path="/opd-gynecology" element={<Index />} />
          <Route path="/opd-pediatrics" element={<Index />} />
          <Route path="/opd-cardiology" element={<Index />} />
          <Route path="/opd-ent" element={<Index />} />
          <Route path="/opd-dental" element={<Index />} />

          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
