import { object, string } from "zod";

export const DriverSchema = object({
	fullname: string()
		.trim()
		.min(7, "El nombre completo debe tener como mínimo 7 carácteres"),
	licenseNumber: string()
		.trim()
		.min(7, "El número de licencia debe tener como mínimo 7 carácteres"),
	expirationDate: string()
		.trim()
		.regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha debe tener formato YYYY-MM-DD"),
	plate: string().trim().min(6, "La placa debe tener como mínimo 6 carácteres"),
	brand: string().trim().min(2, "La marca debe tener como mínimo 2 carácteres"),
	model: string()
		.trim()
		.min(2, "El modelo debe tener como mínimo 2 carácteres"),
	color: string().trim().min(2, "El color debe tener como mínimo 2 carácteres"),
	licenseImage: string().trim().min(1, "La imagen de la licencia es requerida"),
	carPhoto: string().trim().min(1, "La foto del coche es requerida"),
	carDocuments: string().trim().min(1, "Los documentos del coche son requeridos"),
	driverSelfie: string().trim().min(1, "La selfie del conductor es requerida"),
	identityCard: string()
		.trim()
		.min(7, "La cédula debe tener mínimo 7 caracteres")
		.max(9, "La cédula debe tener máximo 9 caracteres"),
	identityCardImage: string().trim().min(1, "La foto de la cédula es requerida"),
	paymentPhone: string()
		.trim()
		.regex(
			/^04\d{2}-\d{7}$/,
			"El número debe tener el formato 04XX-XXXXXXX (ejemplo: 0412-1234567)",
		),
	bank: string().trim().min(1, "Selecciona un banco"),
});
