"use server";

import prisma from "@/lib/prisma";
import { projectSchema, tasksSchema } from "@/schema/form";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export async function getProjectId() {
  const projects = await prisma.project.findMany({
    select: {
      id: true,
      name: true,
    },
  });

  return projects;
}

export async function createTasks(data: z.infer<typeof tasksSchema>) {
  try {
    // Validate data using zod schema
    const validatedData = tasksSchema.parse(data);

    // Create project in database
    const project = await prisma.tasks.create({
      data: {
        id: crypto.randomUUID(), // generate manual
        title: validatedData.title,
        description: validatedData.description || null,
        status: validatedData.status,
        priority: validatedData.priority,
        projectId: validatedData.projectId,
        dueDate: validatedData.duedate ? new Date(validatedData.duedate) : null,
      },
    });

    // Revalidate cache
    revalidatePath("/dashboard/tasks");

    return {
      success: true,
      data: project,
      message: "Task created successfully",
    };
  } catch (error) {
    console.error("Error creating task:", error);

    if (error instanceof Error) {
      return {
        success: false,
        message: error.message,
      };
    }

    return {
      success: false,
      message: "Failed to create project",
    };
  }
}

export async function showTasks() {
  const tasks = await prisma.tasks.findMany({
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      priority: true,
      dueDate: true,
      projectId: true,
      createdAt: true,
      updatedAt: true,
      project: {
        select: {
          name: true,
        },
      },
    },
  });

  return tasks;
}

// Di file action/action.ts
export async function updateTaskStatus(taskId: string, status: string) {
  // Update project status di database
  await prisma.tasks.update({
    where: { id: taskId },
    data: { status: status },
  });
}

export async function getTaskCount() {
  const count = await prisma.tasks.count();
  return count;
}
function getCurrentWeekRange() {
  const now = new Date();

  // getDay(): Minggu = 0, Senin = 1 ... Sabtu = 6
  const day = now.getDay() === 0 ? 7 : now.getDay();

  const monday = new Date(now);
  monday.setDate(now.getDate() - day + 1);
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  return { monday, sunday };
}

export async function getWeeklyTaskAnalytics() {
  const { monday, sunday } = getCurrentWeekRange();

  const tasks = await prisma.tasks.findMany({
    where: {
      createdAt: {
        gte: monday,
        lte: sunday,
      },
    },
    select: {
      createdAt: true,
    },
  });

  // init data Senin–Minggu
  const weekMap = {
    Monday: 0,
    Tuesday: 0,
    Wednesday: 0,
    Thursday: 0,
    Friday: 0,
    Saturday: 0,
    Sunday: 0,
  };

  tasks.forEach((task) => {
    const day = task.createdAt.toLocaleDateString("en-US", {
      weekday: "long",
    });
    weekMap[day as keyof typeof weekMap]++;
  });

  return [
    { day: "M", label: "Monday", value: weekMap.Monday },
    { day: "T", label: "Tuesday", value: weekMap.Tuesday },
    { day: "W", label: "Wednesday", value: weekMap.Wednesday },
    { day: "T", label: "Thursday", value: weekMap.Thursday },
    { day: "F", label: "Friday", value: weekMap.Friday },
    { day: "S", label: "Saturday", value: weekMap.Saturday },
    { day: "S", label: "Sunday", value: weekMap.Sunday },
  ];
}

// Di file action/action.ts
export async function deleteTask(taskId: string) {
  await prisma.tasks.delete({
    where: { id: taskId },
  });

  revalidatePath("/dashboard/tasks");
}
