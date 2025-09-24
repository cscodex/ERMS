import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import AdminDashboard from "./admin-dashboard";
import TeacherDashboard from "./teacher-dashboard";
import InchargeDashboard from "./incharge-dashboard";
import StudentDashboard from "./student-dashboard";

export default function HomePage() {
  const { user } = useAuth();

  if (!user) {
    return <Redirect to="/auth" />;
  }

  // Route to appropriate dashboard based on user role
  switch (user.role) {
    case "admin":
      return <AdminDashboard />;
    case "teacher":
      return <TeacherDashboard />;
    case "class_incharge":
      return <InchargeDashboard />;
    case "student":
      return <StudentDashboard />;
    default:
      return <div>Unknown role</div>;
  }
}
