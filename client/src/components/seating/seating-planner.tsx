import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface Seat {
  id: string;
  position: { row: number; col: number };
  student?: {
    id: string;
    name: string;
    shortName: string;
  };
}

export function SeatingPlanner() {
  const [selectedExam, setSelectedExam] = useState<string>("");
  const [selectedRoom, setSelectedRoom] = useState<string>("");
  const [seats, setSeats] = useState<Seat[]>([]);

  // Generate seat grid (6 columns, 5 rows for demo)
  const generateSeats = () => {
    const seatGrid: Seat[] = [];
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 6; col++) {
        const seatId = `${String.fromCharCode(65 + row)}${col + 1}`;
        seatGrid.push({
          id: seatId,
          position: { row, col },
          student: row === 0 && col < 2 ? {
            id: `student-${seatId}`,
            name: col === 0 ? "Alice Johnson" : "Bob Smith",
            shortName: col === 0 ? "Alice J." : "Bob S.",
          } : undefined,
        });
      }
    }
    setSeats(seatGrid);
  };

  const handleSeatClick = (seatId: string) => {
    // Implementation for seat assignment
    console.log("Seat clicked:", seatId);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Seating Plans</h2>
        <Button onClick={generateSeats} data-testid="button-create-seating">
          Create Seating Plan
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Configuration Panel */}
        <Card>
          <CardHeader>
            <CardTitle>Plan Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Exam</label>
              <Select value={selectedExam} onValueChange={setSelectedExam}>
                <SelectTrigger data-testid="select-exam">
                  <SelectValue placeholder="Select exam" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="math-midterm">Mid-Term Mathematics</SelectItem>
                  <SelectItem value="physics-final">Final Physics</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Room</label>
              <Select value={selectedRoom} onValueChange={setSelectedRoom}>
                <SelectTrigger data-testid="select-room">
                  <SelectValue placeholder="Select room" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="a101">Room A101 (30 seats)</SelectItem>
                  <SelectItem value="b203">Room B203 (40 seats)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Students</label>
              <p className="text-sm text-muted-foreground">28 students to be seated</p>
            </div>
            
            <Button 
              variant="secondary" 
              className="w-full" 
              onClick={generateSeats}
              data-testid="button-auto-generate"
            >
              Auto Generate
            </Button>
          </CardContent>
        </Card>

        {/* Seating Layout */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Room Layout - A101</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Teacher's Desk */}
              <div className="text-center mb-6">
                <div className="inline-block bg-primary/10 border-2 border-primary rounded-lg px-8 py-2">
                  <span className="text-primary font-medium">Teacher's Desk</span>
                </div>
              </div>

              {/* Seating Grid */}
              <div className="grid grid-cols-6 gap-3 mb-6">
                {seats.map((seat) => (
                  <div
                    key={seat.id}
                    className={cn(
                      "aspect-square border-2 rounded-lg flex items-center justify-center text-xs font-medium cursor-pointer transition-colors",
                      seat.student
                        ? "bg-green-100 dark:bg-green-900/30 border-green-300 dark:border-green-700 hover:bg-green-200 dark:hover:bg-green-800/40"
                        : "bg-muted border-border hover:bg-accent"
                    )}
                    onClick={() => handleSeatClick(seat.id)}
                    data-testid={`seat-${seat.id}`}
                  >
                    <div className="text-center">
                      <div className={cn(
                        seat.student 
                          ? "text-green-700 dark:text-green-300" 
                          : "text-muted-foreground"
                      )}>
                        {seat.id}
                      </div>
                      {seat.student && (
                        <div className="text-green-600 dark:text-green-400 text-[10px]">
                          {seat.student.shortName}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-green-100 dark:bg-green-900/30 border border-green-300 dark:border-green-700 rounded"></div>
                    <span className="text-muted-foreground">Assigned</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-muted border border-border rounded"></div>
                    <span className="text-muted-foreground">Available</span>
                  </div>
                </div>
                
                <Button data-testid="button-save-seating">
                  Save Plan
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
