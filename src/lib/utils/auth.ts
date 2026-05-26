import { treeifyError, type ZodType } from "zod";

export const fieldValidator = (schema: ZodType) => ({
  onSubmit: ({ value }: { value: string }) => {
    const result = schema.safeParse(value);

    if (!result.success) {
      console.log("Validation error:", treeifyError(result.error).errors);
    }
    return !result.success ? treeifyError(result.error).errors : undefined;
  },
});
