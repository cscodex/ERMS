import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { 
  BarChart, 
  ClipboardList, 
  CheckCircle, 
  Users, 
  Lock 
} from "lucide-react";

const navigationItems = [
  { key: "dashboard", label: "Dashboard", icon: BarChart },
  { key: "class-exams", label: "Class Exams", icon: ClipboardList },
  { key: "review", label: "Review & Lock", icon: CheckCircle },
  { key: "class-reports", label: "Class Reports", icon: BarChart },
];

export default function InchargeDashboard() {
  const [activeView, setActiveView] = useState("dashboard");

  const { data: classExams } = useQuery({
    queryKey: ["/api/class-exams"],
    queryFn: () => [
      {
        id: "1",
        name: "Mid-Term Mathematics",
        teacherLocked: true,
        classLocked: false,
        teacherName: "John Teacher",
        studentsCount: 28,
      },
    ],
  });

  const renderDashboardView = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Class Exams</p>
                <p className="text-2xl font-bold text-foreground">8</p>
              </div>
              <ClipboardList className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Review</p>
                <p className="text-2xl font-bold text-foreground">3</p>
              </div>
              <CheckCircle className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Class Locked</p>
                <p className="text-2xl font-bold text-foreground">5</p>
              </div>
              <Lock className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <h4 className="font-medium">Mathematics Exam - Teacher Locked</h4>
                <p className="text-sm text-muted-foreground">Locked by John Teacher • Ready for review</p>
              </div>
              <Button size="sm" onClick={() => setActiveView("review")} data-testid="button-review-exam">
                Review
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderReviewView = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Review & Lock Exams</h2>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Exams Ready for Review</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 font-medium text-muted-foreground">Exam Name</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Teacher</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Students</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {classExams?.map((exam) => (
                  <tr key={exam.id} className="border-b border-border hover:bg-accent/50 transition-colors">
                    <td className="p-4 font-medium text-foreground">{exam.name}</td>
                    <td className="p-4 text-foreground">{exam.teacherName}</td>
                    <td className="p-4 text-foreground">{exam.studentsCount}</td>
                    <td className="p-4">
                      <StatusBadge status={exam.teacherLocked ? "locked" : "draft"}>
                        {exam.teacherLocked ? "Teacher Locked" : "Draft"}
                      </StatusBadge>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline" data-testid="button-preview-marks">
                          Preview
                        </Button>
                        {exam.teacherLocked && !exam.classLocked && (
                          <Button size="sm" data-testid="button-class-lock">
                            <Lock className="h-4 w-4 mr-1" />
                            Class Lock
                          </Button>
                        )}
                      </div>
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
      case "review":
        return renderReviewView();
      default:
        return renderDashboardView();
    }
  };

  return (
    <DashboardLayout
      navigationItems={navigationItems}
      activeView={activeView}
      onViewChange={setActiveView}
      role="Class Incharge"
    >
      {renderContent()}
    </DashboardLayout>
  );
}
