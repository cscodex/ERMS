import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/status-badge";

interface GradingRecord {
  id: string;
  studentName: string;
  studentNumber: string;
  theoryMarks: number;
  practicalMarks: number;
  totalMarks: number;
  grade: string;
  remarks: string;
}

interface GradingTableProps {
  records: GradingRecord[];
}

export function GradingTable({ records }: GradingTableProps) {
  const [gradingData, setGradingData] = useState(records);

  const updateMarks = (id: string, field: string, value: string) => {
    setGradingData(prev => 
      prev.map(record => {
        if (record.id === id) {
          const updated = { ...record, [field]: Number(value) };
          // Auto-calculate total and grade
          if (field === 'theoryMarks' || field === 'practicalMarks') {
            updated.totalMarks = updated.theoryMarks + updated.practicalMarks;
            updated.grade = calculateGrade(updated.totalMarks);
          }
          return updated;
        }
        return record;
      })
    );
  };

  const calculateGrade = (total: number): string => {
    if (total >= 90) return "A+";
    if (total >= 80) return "A";
    if (total >= 70) return "B+";
    if (total >= 60) return "B";
    if (total >= 50) return "C+";
    if (total >= 40) return "C";
    return "F";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Student Marks</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-4 font-medium text-muted-foreground">Student Name</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Student Number</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Theory (70)</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Practical (30)</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Total (100)</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Grade</th>
                <th className="text-left p-4 font-medium text-muted-foreground">Remarks</th>
              </tr>
            </thead>
            <tbody>
              {gradingData.map((record) => (
                <tr key={record.id} className="border-b border-border">
                  <td className="p-4 font-medium text-foreground">{record.studentName}</td>
                  <td className="p-4 text-muted-foreground">{record.studentNumber}</td>
                  <td className="p-4">
                    <Input
                      type="number"
                      className="w-20"
                      min="0"
                      max="70"
                      value={record.theoryMarks}
                      onChange={(e) => updateMarks(record.id, 'theoryMarks', e.target.value)}
                      data-testid={`input-theory-${record.id}`}
                    />
                  </td>
                  <td className="p-4">
                    <Input
                      type="number"
                      className="w-20"
                      min="0"
                      max="30"
                      value={record.practicalMarks}
                      onChange={(e) => updateMarks(record.id, 'practicalMarks', e.target.value)}
                      data-testid={`input-practical-${record.id}`}
                    />
                  </td>
                  <td className="p-4 font-semibold text-foreground">{record.totalMarks}</td>
                  <td className="p-4">
                    <StatusBadge status="finalized">{record.grade}</StatusBadge>
                  </td>
                  <td className="p-4">
                    <Input
                      className="w-full"
                      placeholder="Add remarks..."
                      value={record.remarks}
                      onChange={(e) => updateMarks(record.id, 'remarks', e.target.value)}
                      data-testid={`input-remarks-${record.id}`}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
