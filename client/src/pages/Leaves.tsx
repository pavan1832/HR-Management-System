import { useState } from "react";
import { useLeaves, useCreateLeave, useUpdateLeaveStatus } from "@/hooks/use-leaves";
import { useAuth } from "@/hooks/use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Plus, Check, X, Clock } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const createLeaveSchema = z.object({
  leaveType: z.enum(["SICK", "CASUAL", "EARNED"]),
  startDate: z.string().min(1, "Start date required"),
  endDate: z.string().min(1, "End date required"),
  reason: z.string().min(5, "Reason required"),
});

export default function Leaves() {
  const { user } = useAuth();
  const { data: leaves, isLoading } = useLeaves();
  const createMutation = useCreateLeave();
  const updateStatusMutation = useUpdateLeaveStatus();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const isManager = user?.role !== "EMPLOYEE";
  const employeeId = 1; // Demo ID

  const form = useForm<z.infer<typeof createLeaveSchema>>({
    resolver: zodResolver(createLeaveSchema),
    defaultValues: {
      leaveType: "CASUAL",
    }
  });

  const onSubmit = (data: z.infer<typeof createLeaveSchema>) => {
    createMutation.mutate({ ...data, employeeId }, {
      onSuccess: () => {
        setIsDialogOpen(false);
        form.reset();
      },
    });
  };

  const myLeaves = leaves?.filter(l => l.employeeId === employeeId);
  const pendingApprovals = leaves?.filter(l => l.status === "PENDING");

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-display font-bold tracking-tight">Leave Management</h2>
          <p className="text-muted-foreground mt-1">Request time off and manage approvals</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="shadow-lg shadow-primary/25">
              <Plus className="w-4 h-4 mr-2" /> Apply for Leave
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Apply for Leave</DialogTitle>
              <DialogDescription>Submit a new leave request for approval.</DialogDescription>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Leave Type</Label>
                <Select onValueChange={(val) => form.setValue("leaveType", val as any)} defaultValue="CASUAL">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CASUAL">Casual Leave</SelectItem>
                    <SelectItem value="SICK">Sick Leave</SelectItem>
                    <SelectItem value="EARNED">Earned Leave</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Input type="date" {...form.register("startDate")} />
                </div>
                <div className="space-y-2">
                  <Label>End Date</Label>
                  <Input type="date" {...form.register("endDate")} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Reason</Label>
                <Textarea {...form.register("reason")} placeholder="Briefly describe why..." />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Submitting..." : "Submit Request"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue={isManager ? "approvals" : "myleaves"}>
        <TabsList className="mb-4">
          {isManager && <TabsTrigger value="approvals">Approvals ({pendingApprovals?.length || 0})</TabsTrigger>}
          <TabsTrigger value="myleaves">My History</TabsTrigger>
        </TabsList>

        {isManager && (
          <TabsContent value="approvals" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {pendingApprovals?.length === 0 ? (
                <div className="col-span-full text-center py-12 bg-muted/20 rounded-xl border border-dashed">
                  <p className="text-muted-foreground">No pending requests requiring approval.</p>
                </div>
              ) : (
                pendingApprovals?.map((leave) => (
                  <Card key={leave.id} className="shadow-sm hover:shadow-md transition-all">
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-base font-semibold">Employee #{leave.employeeId}</CardTitle>
                          <CardDescription className="text-xs mt-1">Requested on {format(new Date(), 'MMM d')}</CardDescription>
                        </div>
                        <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full font-medium">
                          {leave.leaveType}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3 mb-4">
                        <div className="text-sm">
                          <span className="text-muted-foreground block text-xs uppercase tracking-wider mb-0.5">Duration</span>
                          <span className="font-medium">{format(new Date(leave.startDate), 'MMM d')} - {format(new Date(leave.endDate), 'MMM d, yyyy')}</span>
                        </div>
                        <div className="text-sm">
                          <span className="text-muted-foreground block text-xs uppercase tracking-wider mb-0.5">Reason</span>
                          <p className="text-sm leading-relaxed">{leave.reason}</p>
                        </div>
                      </div>
                      <div className="flex gap-2 pt-2 border-t">
                        <Button 
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white" 
                          size="sm"
                          onClick={() => updateStatusMutation.mutate({ id: leave.id, status: "APPROVED" })}
                        >
                          <Check className="w-4 h-4 mr-2" /> Approve
                        </Button>
                        <Button 
                          variant="destructive" 
                          className="flex-1" 
                          size="sm"
                          onClick={() => updateStatusMutation.mutate({ id: leave.id, status: "REJECTED" })}
                        >
                          <X className="w-4 h-4 mr-2" /> Reject
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        )}

        <TabsContent value="myleaves">
          <Card className="shadow-sm border-border/60">
            <CardContent className="p-0">
              <div className="space-y-4 p-6">
                {myLeaves?.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No leave history found.</p>
                ) : (
                  myLeaves?.map((leave) => (
                    <div key={leave.id} className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-muted/30 rounded-lg border">
                      <div className="space-y-1 mb-3 md:mb-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{leave.leaveType} Leave</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            leave.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                            leave.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                            'bg-amber-100 text-amber-800'
                          }`}>
                            {leave.status}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(leave.startDate), 'MMMM d')} to {format(new Date(leave.endDate), 'MMMM d, yyyy')}
                        </p>
                      </div>
                      <div className="text-sm text-muted-foreground md:text-right max-w-md">
                        <p className="italic">"{leave.reason}"</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
