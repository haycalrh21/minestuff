"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Search, Filter, Calendar, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import {
  showProjects,
  updateProjectStatus,
  deleteProject,
} from "@/app/dashboard/project/action/action";
import { DialogFormProject } from "@/app/dashboard/project/_components/modalForm";

type Project = {
  id: string;
  name: string;
  description: string | null;
  status: string;
  dueDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export function ProjectConttent() {
  const [filter, setFilter] = useState("all");
  const [projects, setProjects] = useState<Project[]>([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedProject, setSelectedProject] = useState<{
    id: string;
    name: string;
    currentStatus: string;
  } | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const res = await showProjects();
      console.log("Fetched projects:", res);
      setProjects(res);
    };

    fetchData();
  }, [refreshKey]);

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const handleCheckboxClick = (
    projectId: string,
    projectName: string,
    currentStatus: string,
  ) => {
    setSelectedProject({ id: projectId, name: projectName, currentStatus });
    setStatusDialogOpen(true);
  };

  const confirmStatusChange = async () => {
    if (!selectedProject) return;

    try {
      const newStatus =
        selectedProject.currentStatus === "completed"
          ? "in progress"
          : "completed";

      setProjects((prevProjects) =>
        prevProjects.map((p) =>
          p.id === selectedProject.id ? { ...p, status: newStatus } : p,
        ),
      );

      await updateProjectStatus(selectedProject.id, newStatus);
      setStatusDialogOpen(false);
      setSelectedProject(null);
    } catch (error) {
      console.error("Failed to update project status:", error);
      handleRefresh();
    }
  };

  const handleDeleteClick = (projectId: string, projectName: string) => {
    setSelectedProject({ id: projectId, name: projectName, currentStatus: "" });
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedProject) return;

    try {
      setProjects((prevProjects) =>
        prevProjects.filter((p) => p.id !== selectedProject.id),
      );

      await deleteProject(selectedProject.id);
      setDeleteDialogOpen(false);
      setSelectedProject(null);
    } catch (error) {
      console.error("Failed to delete project:", error);
      handleRefresh();
    }
  };

  const filteredProjects =
    filter === "all"
      ? projects
      : filter === "completed"
        ? projects.filter((p) => p.status === "completed")
        : projects.filter((p) => p.status !== "completed");

  return (
    <>
      <div className="space-y-6 animate-fade-in">
        <div className="flex justify-end">
          <DialogFormProject onSuccess={handleRefresh} />
        </div>

        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search tasks..." className="pl-10" />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2 bg-transparent">
              <Filter className="w-4 h-4" />
              Filter
            </Button>
            <Button variant="outline" className="gap-2 bg-transparent">
              <Calendar className="w-4 h-4" />
              Date
            </Button>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant={filter === "all" ? "default" : "outline"}
            onClick={() => setFilter("all")}
            size="sm"
          >
            All ({projects.length})
          </Button>
          <Button
            variant={filter === "active" ? "default" : "outline"}
            onClick={() => setFilter("active")}
            size="sm"
          >
            Active ({projects.filter((p) => p.status !== "completed").length})
          </Button>
          <Button
            variant={filter === "completed" ? "default" : "outline"}
            onClick={() => setFilter("completed")}
            size="sm"
          >
            Completed ({projects.filter((p) => p.status === "completed").length}
            )
          </Button>
        </div>

        <div className="grid gap-4">
          {filteredProjects.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No projects found
            </p>
          ) : (
            filteredProjects.map((task, index) => (
              <Card
                key={task.id}
                className="p-4 hover:shadow-lg transition-all duration-300  animate-slide-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-start gap-4">
                  <Checkbox
                    checked={task.status === "completed"}
                    onCheckedChange={() =>
                      handleCheckboxClick(task.id, task.name, task.status)
                    }
                    className="mt-1 cursor-pointer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-1">
                        <h3
                          className={`font-semibold text-foreground ${task.status === "completed" ? "line-through opacity-60" : ""}`}
                        >
                          {task.name}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {task.description || "No description"}
                        </p>
                        <span className="flex items-center gap-1 text-sm text-muted-foreground">
                          <p>Created on </p>
                          {task.createdAt
                            ? new Date(task.createdAt).toLocaleDateString()
                            : "No creation date"}
                        </span>
                      </div>
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <Badge
                          variant={
                            task.status === "completed"
                              ? "default"
                              : task.status === "in progress"
                                ? "secondary"
                                : task.status === "on hold"
                                  ? "destructive"
                                  : "outline"
                          }
                        >
                          {task.status}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 bg-destructive/10 text-destructive hover:text-destructive hover:bg-destructive/20 cursor-pointer"
                          onClick={() => handleDeleteClick(task.id, task.name)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the project "{selectedProject?.name}
              ". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="cursor-pointer bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Update Project Status</AlertDialogTitle>
            <AlertDialogDescription>
              Do you want to change the status of "{selectedProject?.name}" to{" "}
              {selectedProject?.currentStatus === "completed"
                ? "in progress"
                : "completed"}
              ?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmStatusChange}
              className="cursor-pointer bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
