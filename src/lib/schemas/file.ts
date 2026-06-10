import { file, object } from "zod";

export const FileSchema = object({
  pdfFile: file().mime("application/pdf", "Solamente pdf's bro"),
});
