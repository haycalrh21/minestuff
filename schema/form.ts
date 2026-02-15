import z from "zod";

export const bookmarkSchema = z.object({
  url: z.string().min(2, {
    message: "Please enter a valid URL.",
  }),
  title: z.string().min(2, {
    message: "Title must be at least 2 characters.",
  }),
  description: z.string().optional(),
});

export const projectSchema = z.object({
  name: z.string().min(2, {
    message: "Project name must be at least 2 characters.",
  }),

  description: z.string().min(2, {
    message: "Description must be at least 2 characters.",
  }),
  status: z.string().min(2, {
    message: "Status must be at least 2 characters.",
  }),
  duedate: z.string().optional(),
});

export const tasksSchema = z.object({
  title: z.string().min(2, {
    message: "Title must be at least 2 characters.",
  }),
  description: z.string().min(2, {
    message: "Description must be at least 2 characters.",
  }),
  status: z.string().min(2, {
    message: "Status must be at least 2 characters.",
  }),
  priority: z.string().min(2, {
    message: "Priority must be at least 2 characters.",
  }),
  duedate: z.string().optional(),
  projectId: z.string().min(2, {
    message: "Project ID must be at least 2 characters.",
  }),
});
