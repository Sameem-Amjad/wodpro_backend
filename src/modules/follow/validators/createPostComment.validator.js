import { z } from "zod";

export const createPostCommentValidator = z.object({
  comment: z.string({
    required_error: "Comment is required",
    invalid_type_error: "Comment must be a string",
  }),
  parentComment: z
    .string({
      invalid_type_error: "Parent comment must be a string",
    })
    .optional(),
});
