import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { 
  BarChart, 
  Trophy, 
  FileText, 
  Calendar, 
  Download 
} from "lucide-react";

const navigationItems = [
  { key: "dashboard", label: "Dashboard", icon: BarChart },
  { key: "my-results", label: "My Results", icon: Trophy },
  { key: "transcript", label: "Transcript", icon: FileText },
  { key: "exam-schedule", label: "Exam Schedule", icon: Calendar },
];

export default function StudentDashboard() {
  const [activeView, setActiveView] = useState("dashboard");
  const { user } = useAuth();

  const { data: results } = useQuery({
    queryKey: ["/api/students", user?.id, "results"],
    queryFn: () => [
      {
        id: "1",
        subject: "Mathematics",
        examType: "Mid-Term",
        marksObtained: 93,
        totalMarks: 100,
        percentage: 93,
        grade: "A+",
        status: "published",
      },
      {
        id: "2",
        subject: "Physics",
        examType: "Final",
        marksObtained: 87,
        totalMarks: 100,
        percentage: 87,
        grade: "A",
        status: "published",
      },
      {
        id: "3",
        subject: "Chemistry",
        examType: "Mid-Term",
        marksObtained: null,
        totalMarks: 100,
        percentage: null,
        grade: null,
        status: "draft",
      },
    ],
    enabled: !!user?.id,
  });

  const { data: performance } = useQuery({
    queryKey: ["/api/students", user?.id, "performance"],
    queryFn: () => ({
      average: 90,
      rank: "2nd",
      subjects: 8,
    }),
    enabled: !!user?.id,
  });

  const renderDashboardView = () => (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Student Name</p>
              <p className="font-semibold text-foreground">{user?.fullName}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Student Number</p>
              <p className="font-semibold text-foreground">{(user as any)?.studentNumber}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Class</p>
              <p className="font-semibold text-foreground">Class 10A</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Performance Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-500">{performance?.average}%</div>
              <p className="text-sm text-muted-foreground">Average Score</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">{performance?.rank}</div>
              <p className="text-sm text-muted-foreground">Class Rank</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-500">{performance?.subjects}</div>
              <p className="text-sm text-muted-foreground">Subjects</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Results</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {results?.slice(0, 3).map((result) => (
              <div key={result.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <h4 className="font-medium">{result.subject}</h4>
                  <p className="text-sm text-muted-foreground">{result.examType}</p>
                </div>
                <div className="text-right">
                  {result.marksObtained ? (
                    <>
                      <p className="font-semibold">{result.marksObtained}/{result.totalMarks}</p>
                      <StatusBadge status="published">{result.grade}</StatusBadge>
                    </>
                  ) : (
                    <StatusBadge status="draft">Pending</StatusBadge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderResultsView = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">My Results</h2>
        <Button data-testid="button-download-transcript">
          <Download className="h-4 w-4 mr-2" />
          Download Transcript
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Examination Results</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 font-medium text-muted-foreground">Subject</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Exam Type</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Marks Obtained</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Total Marks</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Percentage</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Grade</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {results?.map((result) => (
                  <tr key={result.id} className="border-b border-border">
                    <td className="p-4 font-medium text-foreground">{result.subject}</td>
                    <td className="p-4 text-foreground">{result.examType}</td>
                    <td className="p-4 text-foreground">
                      {result.marksObtained || "-"}
                    </td>
                    <td className="p-4 text-foreground">{result.totalMarks}</td>
                    <td className="p-4 text-foreground">
                      {result.percentage ? `${result.percentage}%` : "-"}
                    </td>
                    <td className="p-4">
                      {result.grade ? (
                        <StatusBadge status="finalized">{result.grade}</StatusBadge>
                      ) : (
                        <StatusBadge status="draft">Pending</StatusBadge>
                      )}
                    </td>
                    <td className="p-4">
                      <StatusBadge 
                        status={result.status === "published" ? "published" : "draft"}
                      >
                        {result.status === "published" ? "Published" : "Draft"}
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderContent = () => {
    switch (activeView) {
      case "dashboard":
        return renderDashboardView();
      case "my-results":
        return renderResultsView();
      default:
        return renderDashboardView();
    }
  };

  return (
    <DashboardLayout
      navigationItems={navigationItems}
      activeView={activeView}
      onViewChange={setActiveView}
      role="Student"
    >
      {renderContent()}
    </DashboardLayout>
  );
}
