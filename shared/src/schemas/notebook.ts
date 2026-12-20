import { z } from "zod";
import { EntitySchema } from "./entity.js";

export const NotebookSchema = EntitySchema.extend({
  id: z.string(),
  title: z.string(),
})

export type Notebook = z.infer<typeof NotebookSchema>;
