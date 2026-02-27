import z from "zod";

export const getWorkoutNotificationValidator = z.object({

    workoutId: z.string().min(1, "Workout ID is required"),
    message: z.string().min(1, "Message is required"),
    title: z.string().min(1, "Title is required").optional(),
    complete: z.boolean()

});
export const notificationValidator = z.object({
    isEmail: z.boolean(),
    emails: z.array(z.string().email("Invalid email address")).optional(),
    userIds: z.array(z.string().min(1, "ID is required")).optional(),
    title: z.string().min(1, "Title is required").optional(),
    message: z.string().min(1, "Message is required").optional()
}).superRefine((data, ctx) => {
    if (data.isEmail) {
        if (!data.emails || data.emails.length === 0) {
            ctx.addIssue({
                path: ["emails"],
                code: z.ZodIssueCode.custom,
                message: "At least one email is required when isEmail is true"
            });
        }
    } else {
        if (!data.userIds || data.userIds.length === 0) {
            ctx.addIssue({
                path: ["userIds"],
                code: z.ZodIssueCode.custom,
                message: "At least one user ID is required when isEmail is false"
            });
        }
    }
});
