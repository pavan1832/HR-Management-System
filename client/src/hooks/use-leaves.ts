import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { InsertLeave } from "@shared/schema";
import { useAuthHeaders } from "./use-auth";
import { useToast } from "./use-toast";

export function useLeaves(filters?: { employeeId?: number; status?: "PENDING" | "APPROVED" | "REJECTED" }) {
  const headers = useAuthHeaders();
  const queryParams = new URLSearchParams();
  if (filters?.employeeId) queryParams.append("employeeId", filters.employeeId.toString());
  if (filters?.status) queryParams.append("status", filters.status);
  
  const queryString = queryParams.toString() ? `?${queryParams.toString()}` : "";

  return useQuery({
    queryKey: [api.leaves.list.path, filters],
    queryFn: async () => {
      const res = await fetch(api.leaves.list.path + queryString, { headers });
      if (!res.ok) throw new Error("Failed to fetch leave requests");
      return api.leaves.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateLeave() {
  const queryClient = useQueryClient();
  const headers = useAuthHeaders();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertLeave) => {
      const res = await fetch(api.leaves.create.path, {
        method: api.leaves.create.method,
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error("Failed to submit leave request");
      return api.leaves.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.leaves.list.path] });
      toast({
        title: "Request Submitted",
        description: "Your leave request has been sent for approval.",
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Submission Failed",
        description: error.message,
      });
    },
  });
}

export function useUpdateLeaveStatus() {
  const queryClient = useQueryClient();
  const headers = useAuthHeaders();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: "APPROVED" | "REJECTED" }) => {
      const url = buildUrl(api.leaves.updateStatus.path, { id });
      const res = await fetch(url, {
        method: api.leaves.updateStatus.method,
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) throw new Error("Failed to update leave status");
      return api.leaves.updateStatus.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.leaves.list.path] });
      toast({
        title: `Request ${variables.status === 'APPROVED' ? 'Approved' : 'Rejected'}`,
        description: `Leave request has been ${variables.status.toLowerCase()}.`,
        variant: variables.status === 'APPROVED' ? 'default' : 'destructive',
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: error.message,
      });
    },
  });
}
