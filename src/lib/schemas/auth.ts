import { email, object, string } from "zod";

const BaseAuthSchema = object({
  fullname: string()
    .trim()
    .min(7, "El nombre completo debe tener como mínimo 7 carácteres"),
  email: email("El correo que has ingresado no es válido").trim(),
  phoneNumber: string()
    .trim()
    .regex(
      /^04\d{2}-\d{7}$/,
      "El número de teléfono debe tener el formato 04XX-XXXXXXX (ejemplo: 0412-1234567)",
    ),
  password: string()
    .trim()
    .min(8, "La contraseña debe tener como mínimo 8 caracteres")
    .regex(
      /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/,
      "La contraseña debe contener al menos una mayúscula, una minúscula, un número y un carácter especial (!@#$%^&*)",
    ),
  confirmPassword: string()
    .trim()
    .min(8, "La contraseña debe tener como mínimo 8 caracteres")
    .regex(
      /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/,
      "La contraseña confirmada debe contener al menos una mayúscula, una minúscula, un número, un carácter especial (!@#$%^&*) y ser igual a la contraseña",
    ),
});

export const SignInSchema = BaseAuthSchema.omit({
  fullname: true,
  phoneNumber: true,
  confirmPassword: true,
});

export const SignUpSchema = BaseAuthSchema.refine(
  (data) => data.password === data.confirmPassword,
  {
    error: "Las contraseñas deben ser iguales",
    path: ["confirmPassword"],
  },
);
