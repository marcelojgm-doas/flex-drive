import { email, object, string } from "zod";

const BaseAuthSchema = object({
  fullname: string()
    .trim()
    .min(6, "El nombre completo debe tener como mínimo 7 carácteres"),
  email: email("Correo inválido").trim(),
  phoneNumber: string().min(
    12,
    "El número de teléfono debe tener como mínimo 12 números",
  ),
  password: string()
    .trim()
    .min(6, "La contraseña debe tener como mínimo 8 carácteres"),
  confirmPassword: string().trim().min(1),
});

export const SignInSchema = BaseAuthSchema.omit({
  fullname: true,
  phoneNumber: true,
  confirmPassword: true,
});

export const SignUpSchema = BaseAuthSchema.refine(
  (data) => data.password === data.confirmPassword,
  {
    error: "Passwords do not match",
    path: ["confirmPassword"],
  },
);
