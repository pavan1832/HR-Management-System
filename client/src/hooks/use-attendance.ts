import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useAuthHeaders } from "./use-auth";
import { useToast } from "./use-toast";

export function useAttendance(filters?: { employeeId?: number; date?: string }) {
  const headers = useAuthHeaders();
  // Construct query string manually since URLSearchParams handles undefined poorly
  const queryParams = new URLSearchParams();
  if (filters?.employeeId) queryParams.append("employeeId", filters.employeeId.toString());
  if (filters?.date) queryParams.append("date", filters.date);
  
  const queryString = queryParams.toString() ? `?${queryParams.toString()}` : "";

  return useQuery({
    queryKey: [api.attendance.list.path, filters],
    queryFn: async () => {
      const res = await fetch(api.attendance.list.path + queryString, { headers });
      if (!res.ok) throw new Error("Failed to fetch attendance records");
      return api.attendance.list.responses[200].parse(await res.json());
    },
  });
}

export function useCheckIn() {
  const queryClient = useQueryClient();
  const headers = useAuthHeaders();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (employeeId: number) => {
      const res = await fetch(api.attendance.checkIn.path, {
        method: api.attendance.checkIn.method,
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId }),
      });
      if (!res.ok) throw new Error("Failed to check in");
      return api.attendance.checkIn.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.attendance.list.path] });
      toast({
        title: "Checked In",
        description: "Your attendance has been recorded for today.",
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Check-in Failed",
        description: error.message,
      });
    },
  });
}

export function useCheckOut() {
  const queryClient = useQueryClient();
  const headers = useAuthHeaders();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (employeeId: number) => {
      const res = await fetch(api.attendance.checkOut.path, {
        method: api.attendance.checkOut.method,
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId }),
      });
      if (!res.ok) throw new Error("Failed to check out");
      return api.attendance.checkOut.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.attendance.list.path] });
      toast({
        title: "Checked Out",
        description: "Your check-out time has been recorded.",
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Check-out Failed",
        description: error.message,
      });
    },
  });
}
