import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { GradingTable } from "@/components/grading/grading-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { 
  BarChart, 
  ClipboardList, 
  Edit, 
  Users, 
  Save, 
  Lock 
} from "lucide-react";

const navigationItems = [
  { key: "dashboard", label: "Dashboard", icon: BarChart },
  { key: "my-exams", label: "My Exams", icon: ClipboardList },
  { key: "grading", label: "Grading", icon: Edit },
  { key: "my-students", label: "My Students", icon: Users },
];

export default function TeacherDashboard() {
  const [activeView, setActiveView] = useState("dashboard");
  const { user } = useAuth();

  const { data: myExams } = useQuery({
    queryKey: ["/api/teachers", user?.id, "exams"],
    enabled: !!user?.id,
  });

  const { data: examRecords } = useQuery({
    queryKey: ["/api/exams", "current", "records"],
    queryFn: () => [
      {
        id: "1",
        studentName: "Alice Johnson",
        studentNumber: "STU001",
        theoryMarks: 65,
        practicalMarks: 28,
        totalMarks: 93,
        grade: "A+",
        remarks: "Excellent performance",
      },
      {
        id: "2",
        studentName: "Bob Smith",
        studentNumber: "STU002",
        theoryMarks: 58,
        practicalMarks: 22,
        totalMarks: 80,
        grade: "B+",
        remarks: "Good work",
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
                <p className="text-sm text-muted-foreground">My Exams</p>
                <p className="text-2xl font-bold text-foreground">5</p>
              </div>
              <ClipboardList className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Grading</p>
                <p className="text-2xl font-bold text-foreground">12</p>
              </div>
              <Edit className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Locked Subjects</p>
                <p className="text-2xl font-bold text-foreground">3</p>
              </div>
              <Lock className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Exams</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <h4 className="font-medium">Mid-Term Mathematics</h4>
                <p className="text-sm text-muted-foreground">Class 10A • Due: Nov 15, 2024</p>
              </div>
              <StatusBadge status="draft">Draft</StatusBadge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderGradingView = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Grade Students</h2>
        <div className="flex items-center gap-2">
          <Button variant="outline" data-testid="button-save-draft">
            <Save className="h-4 w-4 mr-2" />
            Save Draft
          </Button>
          <Button data-testid="button-lock-subject">
            <Lock className="h-4 w-4 mr-2" />
            Lock Subject
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div>
              <p className="text-sm text-muted-foreground">Exam</p>
              <p className="font-semibold text-foreground">Mid-Term Mathematics</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Class</p>
              <p className="font-semibold text-foreground">Class 10A</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Subject</p>
              <p className="font-semibold text-foreground">Mathematics</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <GradingTable records={examRecords || []} />
    </div>
  );

  const renderContent = () => {
    switch (activeView) {
      case "dashboard":
        return renderDashboardView();
      case "grading":
        return renderGradingView();
      default:
        return renderDashboardView();
    }
  };

  return (
    <DashboardLayout
      navigationItems={navigationItems}
      activeView={activeView}
      onViewChange={setActiveView}
      role="Teacher"
    >
      {renderContent()}
    </DashboardLayout>
  );
}
