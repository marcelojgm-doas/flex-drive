import { object, string } from "zod";

export const DriverSchema = object({
  identityCard: string()
    .trim()
    .min(7, "La cédula debe tener mínimo 7 caracteres")
    .max(9, "La cédula debe tener máximo 9 caracteres"),

  licenseNumber: string()
    .trim()
    .min(7, "El número de licencia debe tener como mínimo 7 caracteres"),

  expirationDate: string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha debe tener formato YYYY-MM-DD"),

  plate: string().trim().min(6, "La placa debe tener como mínimo 6 caracteres"),

  brand: string().trim().min(2, "La marca debe tener como mínimo 2 caracteres"),

  model: string()
    .trim()
    .min(2, "El modelo debe tener como mínimo 2 caracteres"),

  color: string().trim().min(2, "El color debe tener como mínimo 2 caracteres"),

  paymentPhone: string()
    .trim()
    .regex(
      /^04\d{2}-\d{7}$/,
      "El número debe tener el formato 04XX-XXXXXXX (ejemplo: 0412-1234567)",
    ),

  bankCode: string().trim().min(1, "Selecciona un banco"),

  licenseImage: string().trim().min(1, "La imagen de la licencia es requerida"),

  carImage: string().trim().min(1, "La foto del coche es requerida"),

  identityImage: string().trim().min(1, "La foto de la cédula es requerida"),

  driverSelfie: string().trim().min(1, "La selfie del conductor es requerida"),

  carDocuments: string()
    .trim()
    .min(1, "Los documentos del coche son requeridos"),
});
