'use client';
import { useAuthStore } from '../store/auth';
import { TeacherDashboard } from '../components/TeacherDashboard';
import { StudentDashboard } from '../components/StudentDashboard';

export default function DashboardPage() {
  const { user } = useAuthStore();
  
  // Render layout dynamically based on Roles
  if (user?.role === 'STUDENT') {
    return <StudentDashboard />;
  }
  
  return <TeacherDashboard />;
}
