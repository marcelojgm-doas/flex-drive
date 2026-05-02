import { email, object, string } from "zod";

const BaseAuthSchema = object({
  fullname: string()
    .trim()
    .min(7, "El nombre completo debe tener como mínimo 7 carácteres"),
  email: email("Correo inválido").trim(),
  phoneNumber: string()
    .trim()
    .regex(
      /^04\d{2}-\d{7}$/,
      "El número de teléfono debe tener el formato 04XX-XXXXXXX (ejemplo: 0412-1234567)",
    ),
  password: string()
    .trim()
    .min(8, "La contraseña debe tener como mínimo 8 carácteres"),
  confirmPassword: string().trim(),
});

export const SignInSchema = BaseAuthSchema.omit({
  fullname: true,
  phoneNumber: true,
  confirmPassword: true,
});

export const SignUpSchema = BaseAuthSchema.refine(
  (data) => data.password === data.confirmedPassword,
  {
    error: "Las contraseñas deben ser iguales",
    path: ["confirmedPassword"],
  },
);

export const DriverSchema = object({
  fullname: string()
    .trim()
    .min(7, "El nombre completo debe tener como mínimo 7 carácteres"),
  licenseNumber: string()
    .trim()
    .min(7, "El número de licencia debe tener como mínimo 7 carácteres"),
  licenseExpiry: string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha debe tener formato YYYY-MM-DD"),
  plate: string()
    .trim()
    .min(6, "La placa debe tener como mínimo 6 carácteres"),
  brand: string()
    .trim()
    .min(2, "La marca debe tener como mínimo 2 carácteres"),
  model: string()
    .trim()
    .min(2, "El modelo debe tener como mínimo 2 carácteres"),
  color: string()
    .trim()
    .min(2, "El color debe tener como mínimo 2 carácteres"),
  licenseImage: string()
    .trim()
    .min(1, "La imagen de la licencia es requerida"),
});
