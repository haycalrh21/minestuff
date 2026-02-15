import { Sidebar } from "@/components/dashboard/sidebar";
import { Header } from "@/components/dashboard/header";

import { Button } from "@/components/ui/button";
import { TasksContent } from "@/components/dashboard/components/tasks/tasks-content";

export default function TasksPage() {
  return (
    <div className="flex min-h-screen bg-background">
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      <main className="flex-1 p-4 lg:p-6 lg:ml-64">
        <Header
          title="Tasks"
          description="Manage and organize your tasks efficiently."
        />

        <div className="mt-6">
          <TasksContent />
        </div>
      </main>
    </div>
  );
}
