import { treeifyError, type ZodType } from "zod";

export const fieldValidator = (schema: ZodType) => ({
  onSubmit: ({ value }: { value: string }) => {
    const result = schema.safeParse(value);

    return !result.success ? treeifyError(result.error).errors : undefined;
  },
});
