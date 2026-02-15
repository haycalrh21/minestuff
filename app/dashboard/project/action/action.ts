"use server";

import prisma from "@/lib/prisma";
import { projectSchema } from "@/schema/form";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export async function createProject(data: z.infer<typeof projectSchema>) {
  try {
    // Validate data using zod schema
    const validatedData = projectSchema.parse(data);

    // Create project in database
    const project = await prisma.project.create({
      data: {
        id: crypto.randomUUID(), // generate manual
        name: validatedData.name,
        description: validatedData.description || null,
        status: validatedData.status,
        dueDate: validatedData.duedate ? new Date(validatedData.duedate) : null,
      },
    });

    // Revalidate cache
    revalidatePath("/dashboard/project");

    return {
      success: true,
      data: project,
      message: "Project created successfully",
    };
  } catch (error) {
    console.error("Error creating project:", error);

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

export async function showProjects() {
  const projects = await prisma.project.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });
  return projects;
  //   JSON.parse(JSON.stringify(projects));
}

// Di file action/action.ts
export async function updateProjectStatus(projectId: string, status: string) {
  // Update project status di database
  await prisma.project.update({
    where: { id: projectId },
    data: { status: status },
  });
}

export async function getProjectCount() {
  const count = await prisma.project.count();
  return count;
}

export async function getProjectStatusCount() {
  const [completed, inProgress] = await Promise.all([
    prisma.project.count({
      where: {
        status: "completed",
      },
    }),
    prisma.project.count({
      where: {
        status: "in progress",
      },
    }),
  ]);

  return {
    completed,
    inProgress,
  };
}
// Di file action/action.ts
export async function deleteProject(projectId: string) {
  await prisma.project.delete({
    where: { id: projectId },
  });

  revalidatePath("/dashboard/project");
}
