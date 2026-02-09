import { useAttendance, useCheckIn, useCheckOut } from "@/hooks/use-attendance";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from "date-fns";
import { LogIn, LogOut, Clock, Calendar } from "lucide-react";

export default function Attendance() {
  const { user } = useAuth();
  const { data: records, isLoading } = useAttendance();
  const checkIn = useCheckIn();
  const checkOut = useCheckOut();

  // Mock employee ID logic - in real app would link to user's employee ID
  const employeeId = 1; // Assuming demo ID

  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const todayRecord = records?.find(r => r.date === todayStr && r.employeeId === employeeId);
  const isCheckedIn = !!todayRecord?.checkIn && !todayRecord?.checkOut;
  const isCheckedOut = !!todayRecord?.checkOut;

  const handleCheckAction = () => {
    if (isCheckedIn) {
      checkOut.mutate(employeeId);
    } else if (!isCheckedOut) {
      checkIn.mutate(employeeId);
    }
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-3xl font-display font-bold tracking-tight">Attendance</h2>
        <p className="text-muted-foreground mt-1">Track your daily work hours</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Check-in Card */}
        <Card className="col-span-1 border-primary/20 shadow-lg shadow-primary/5 bg-gradient-to-br from-card to-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Today's Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center py-4">
              <p className="text-4xl font-bold font-mono text-foreground tracking-widest">
                {format(new Date(), 'HH:mm')}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {format(new Date(), 'EEEE, MMMM do')}
              </p>
            </div>

            <Button
              size="lg"
              className={`w-full h-14 text-lg font-semibold shadow-xl transition-all ${
                isCheckedIn 
                  ? "bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/25" 
                  : isCheckedOut
                  ? "bg-muted text-muted-foreground cursor-not-allowed"
                  : "bg-primary hover:bg-primary/90 shadow-primary/25"
              }`}
              onClick={handleCheckAction}
              disabled={isCheckedOut || checkIn.isPending || checkOut.isPending}
            >
              {checkIn.isPending || checkOut.isPending ? (
                "Processing..."
              ) : isCheckedIn ? (
                <>
                  <LogOut className="mr-2 h-5 w-5" /> Check Out
                </>
              ) : isCheckedOut ? (
                "Completed for Today"
              ) : (
                <>
                  <LogIn className="mr-2 h-5 w-5" /> Check In
                </>
              )}
            </Button>

            {todayRecord && (
              <div className="grid grid-cols-2 gap-2 text-xs text-center mt-2">
                <div className="p-2 bg-background rounded-lg border">
                  <span className="text-muted-foreground block">Check In</span>
                  <span className="font-semibold">{todayRecord.checkIn ? format(new Date(todayRecord.checkIn), 'HH:mm') : '-'}</span>
                </div>
                <div className="p-2 bg-background rounded-lg border">
                  <span className="text-muted-foreground block">Check Out</span>
                  <span className="font-semibold">{todayRecord.checkOut ? format(new Date(todayRecord.checkOut), 'HH:mm') : '-'}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* History Table */}
        <Card className="col-span-1 md:col-span-2 shadow-sm border-border/60">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-muted-foreground" />
              Recent History
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>Date</TableHead>
                    <TableHead>Check In</TableHead>
                    <TableHead>Check Out</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={4} className="h-24 text-center">Loading...</TableCell>
                    </TableRow>
                  ) : records?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="h-24 text-center">No records found.</TableCell>
                    </TableRow>
                  ) : (
                    records?.slice(0, 5).map((record) => (
                      <TableRow key={record.id}>
                        <TableCell className="font-medium">{format(new Date(record.date), 'MMM d, yyyy')}</TableCell>
                        <TableCell>{record.checkIn ? format(new Date(record.checkIn), 'HH:mm a') : '-'}</TableCell>
                        <TableCell>{record.checkOut ? format(new Date(record.checkOut), 'HH:mm a') : '-'}</TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            record.status === 'PRESENT' ? 'bg-green-100 text-green-800' : 
                            record.status === 'ABSENT' ? 'bg-red-100 text-red-800' : 
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {record.status}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
