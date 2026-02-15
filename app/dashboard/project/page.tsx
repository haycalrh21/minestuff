import { Sidebar } from "@/components/dashboard/sidebar";
import { Header } from "@/components/dashboard/header";

import { ProjectConttent } from "@/components/dashboard/components/project/project-content";

export default function ProjectPage() {
  return (
    <div className="flex min-h-screen bg-background">
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      <main className="flex-1 p-4 lg:p-6 lg:ml-64">
        <Header
          title="Project"
          description="Manage and organize your tasks efficiently."
          //   actions={<DialogDemo />}
        />

        <div className="mt-6">
          <ProjectConttent />
        </div>
      </main>
    </div>
  );
}
