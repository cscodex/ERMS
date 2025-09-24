import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/status-badge";
import { 
  Users, 
  ClipboardList, 
  Clock, 
  CheckCircle, 
  Plus, 
  Eye, 
  Edit, 
  BarChart 
} from "lucide-react";

const navigationItems = [
  { key: "dashboard", label: "Dashboard", icon: BarChart },
  { key: "exams", label: "Exams", icon: ClipboardList },
  { key: "students", label: "Students", icon: Users },
  { key: "teachers", label: "Teachers", icon: Users },
  { key: "classes", label: "Classes", icon: Users },
  { key: "seating", label: "Seating Plans", icon: Users },
  { key: "reports", label: "Reports", icon: BarChart },
];

export default function AdminDashboard() {
  const [activeView, setActiveView] = useState("dashboard");

  const { data: stats } = useQuery({
    queryKey: ["/api/admin/stats"],
    queryFn: () => ({
      totalStudents: 156,
      activeExams: 8,
      pendingReviews: 12,
      completed: 45,
    }),
  });

  const { data: exams } = useQuery({
    queryKey: ["/api/exams"],
  });

  const { data: recentActivity } = useQuery({
    queryKey: ["/api/admin/activity"],
    queryFn: () => [
      {
        id: 1,
        type: "grading",
        message: "Mathematics exam graded by John Teacher",
        time: "2 hours ago",
        icon: "edit",
      },
      {
        id: 2,
        type: "lock",
        message: "Class 10A exam locked by Sarah Incharge",
        time: "5 hours ago",
        icon: "lock",
      },
      {
        id: 3,
        type: "finalize",
        message: "Physics exam results finalized",
        time: "1 day ago",
        icon: "check",
      },
    ],
  });

  const renderDashboardView = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Students</p>
                <p className="text-2xl font-bold text-foreground">{stats?.totalStudents || 0}</p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Users className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Exams</p>
                <p className="text-2xl font-bold text-foreground">{stats?.activeExams || 0}</p>
              </div>
              <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
                <ClipboardList className="h-6 w-6 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Reviews</p>
                <p className="text-2xl font-bold text-foreground">{stats?.pendingReviews || 0}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-500/10 rounded-lg flex items-center justify-center">
                <Clock className="h-6 w-6 text-yellow-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-foreground">{stats?.completed || 0}</p>
              </div>
              <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentActivity?.map((activity) => (
              <div key={activity.id} className="flex items-center gap-3">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <Edit className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-foreground">{activity.message}</p>
                  <p className="text-xs text-muted-foreground">{activity.time}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button 
              variant="outline" 
              className="w-full justify-start" 
              onClick={() => setActiveView("exams")}
              data-testid="button-create-exam"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create New Exam
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-start"
              data-testid="button-finalize-results"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Finalize Results
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-start" 
              onClick={() => setActiveView("seating")}
              data-testid="button-seating-plan"
            >
              <Users className="h-4 w-4 mr-2" />
              Create Seating Plan
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-start" 
              onClick={() => setActiveView("reports")}
              data-testid="button-reports"
            >
              <BarChart className="h-4 w-4 mr-2" />
              Generate Reports
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderExamsView = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Examination Management</h2>
        <Button data-testid="button-create-exam-modal">
          <Plus className="h-4 w-4 mr-2" />
          Create Exam
        </Button>
      </div>

      {/* Exam Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="text-center p-4">
          <StatusBadge status="draft" className="mb-2">Draft</StatusBadge>
          <p className="text-2xl font-bold text-foreground">3</p>
          <p className="text-sm text-muted-foreground">Exams in draft</p>
        </Card>
        <Card className="text-center p-4">
          <StatusBadge status="locked" className="mb-2">Teacher Locked</StatusBadge>
          <p className="text-2xl font-bold text-foreground">5</p>
          <p className="text-sm text-muted-foreground">Teacher locked</p>
        </Card>
        <Card className="text-center p-4">
          <StatusBadge status="finalized" className="mb-2">Class Locked</StatusBadge>
          <p className="text-2xl font-bold text-foreground">2</p>
          <p className="text-sm text-muted-foreground">Class locked</p>
        </Card>
        <Card className="text-center p-4">
          <StatusBadge status="published" className="mb-2">Published</StatusBadge>
          <p className="text-2xl font-bold text-foreground">8</p>
          <p className="text-sm text-muted-foreground">Published</p>
        </Card>
      </div>

      {/* Exams Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Exams</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 font-medium text-muted-foreground">Exam Name</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Class</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Controller</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border hover:bg-accent/50 transition-colors">
                  <td className="p-4">
                    <div>
                      <p className="font-medium text-foreground">Mid-Term Mathematics</p>
                      <p className="text-sm text-muted-foreground">MTH-2024-01</p>
                    </div>
                  </td>
                  <td className="p-4 text-foreground">Class 10A</td>
                  <td className="p-4 text-foreground">2024-03-15</td>
                  <td className="p-4">
                    <StatusBadge status="locked">Teacher Locked</StatusBadge>
                  </td>
                  <td className="p-4 text-foreground">John Teacher</td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="ghost" data-testid="button-view-exam">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" data-testid="button-edit-exam">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" data-testid="button-finalize-exam">
                        <CheckCircle className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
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
      case "exams":
        return renderExamsView();
      default:
        return renderDashboardView();
    }
  };

  return (
    <DashboardLayout
      navigationItems={navigationItems}
      activeView={activeView}
      onViewChange={setActiveView}
      role="Admin"
    >
      {renderContent()}
    </DashboardLayout>
  );
}
