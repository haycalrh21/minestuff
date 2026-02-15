"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Search, Filter, Calendar, Trash2 } from "lucide-react";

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

import { DialogFormTasks } from "@/app/dashboard/tasks/_components/modalFormTasks";
import {
  deleteTask,
  showTasks,
  updateTaskStatus,
} from "@/app/dashboard/tasks/action/action";

type Tasks = {
  id: string;
  title: string;
  description: string | null;
  status: string | null;
  dueDate?: Date | null;
  priority: string | null;
  projectId: string;
  createdAt: Date;
  updatedAt: Date;
  project: {
    name: string;
  } | null;
};

export function TasksContent() {
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");
  const [tasks, setTasks] = useState<Tasks[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);

  const [selectedTask, setSelectedTask] = useState<{
    id: string;
    title: string;
    currentStatus: Tasks["status"];
  } | null>(null);

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  useEffect(() => {
    const fetchData = async () => {
      const res = await showTasks();
      setTasks(res);
    };
    fetchData();
  }, [refreshKey]);

  const filteredTasks =
    filter === "all"
      ? tasks
      : filter === "completed"
        ? tasks.filter((t) => t.status === "completed")
        : tasks.filter((t) => t.status !== "completed");

  const handleDeleteClick = (id: string, title: string) => {
    setSelectedTask({ id, title, currentStatus: "completed" });
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedTask) return;
    setTasks((prev) => prev.filter((t) => t.id !== selectedTask.id));
    await deleteTask(selectedTask.id);
    setDeleteDialogOpen(false);
    handleRefresh();
  };

  const handleCheckboxClick = (
    id: string,
    title: string,
    status: Tasks["status"],
  ) => {
    setSelectedTask({ id, title, currentStatus: status });
    setStatusDialogOpen(true);
  };

  const confirmStatusChange = async () => {
    if (!selectedTask) return;

    const newStatus =
      selectedTask.currentStatus === "completed" ? "in progress" : "completed";

    setTasks((prev) =>
      prev.map((t) =>
        t.id === selectedTask.id ? { ...t, status: newStatus } : t,
      ),
    );

    await updateTaskStatus(selectedTask.id, newStatus);
    setStatusDialogOpen(false);
    handleRefresh();
  };

  return (
    <>
      <div className="space-y-6 animate-fade-in">
        <div className="flex justify-end">
          <DialogFormTasks onSuccess={handleRefresh} />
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
            All ({tasks.length})
          </Button>
          <Button
            variant={filter === "active" ? "default" : "outline"}
            onClick={() => setFilter("active")}
            size="sm"
          >
            Active ({tasks.filter((t) => t.status !== "completed").length})
          </Button>
          <Button
            variant={filter === "completed" ? "default" : "outline"}
            onClick={() => setFilter("completed")}
            size="sm"
          >
            Completed ({tasks.filter((t) => t.status === "completed").length})
          </Button>
        </div>

        <div className="grid gap-4">
          {filteredTasks.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No tasks found
            </p>
          ) : (
            filteredTasks.map((task, index) => (
              <Card
                key={task.id}
                className="p-4 hover:shadow-lg transition-all duration-300 animate-slide-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-start gap-4">
                  <Checkbox
                    checked={task.status === "completed"}
                    onCheckedChange={() =>
                      handleCheckboxClick(task.id, task.title, task.status)
                    }
                    className="mt-1"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <h3
                            className={`font-semibold ${
                              task.status === "completed"
                                ? "line-through opacity-60"
                                : ""
                            }`}
                          >
                            {task.title}
                          </h3>

                          <Badge
                            className={
                              task.priority === "high"
                                ? "bg-red-500 text-white"
                                : task.priority === "medium"
                                  ? "bg-blue-500 text-white"
                                  : "bg-yellow-500 text-black"
                            }
                          >
                            {task.priority ?? "low"}
                          </Badge>
                        </div>

                        <p className="text-sm text-muted-foreground">
                          {task.description || "No description"}
                        </p>

                        <p className="text-xs text-muted-foreground">
                          Project: {task.project?.name ?? "No project"}
                        </p>

                        <span className="text-xs text-muted-foreground">
                          Created on{" "}
                          {new Date(task.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <Badge
                          variant={
                            task.status === "completed"
                              ? "default"
                              : task.status === "in progress"
                                ? "secondary"
                                : "destructive"
                          }
                        >
                          {task.status}
                        </Badge>

                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 bg-destructive/10 text-destructive"
                          onClick={() => handleDeleteClick(task.id, task.title)}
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
              This will permanently delete "{selectedTask?.title}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Update Task Status</AlertDialogTitle>
            <AlertDialogDescription>
              Change status of "{selectedTask?.title}"?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmStatusChange}>
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
