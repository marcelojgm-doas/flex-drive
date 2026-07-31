import { useState } from "react";
import { Alert } from "react-native";
import { supabase } from "@/lib/supabase";
import { pickDocumentFromFileSystem } from "@/lib/utils/documentPicker";
import { pickImageFromGallery } from "@/lib/utils/imagePicker";
import type { PickedFile } from "@/types/file";
import { useUpload } from "./useUpload";
import { useAuthStore } from "../stores/auth";

export type DriverFormValues = {
  identityCard: string;
  licenseNumber: string;
  expirationDate: string;
  plate: string;
  brand: string;
  model: string;
  color: string;
  paymentPhone: string;
  bankCode: string;
  licenseImage: string;
  carImage: string;
  identityImage: string;
  driverSelfie: string;
  carDocuments: string;
};

const FILE_CONFIG: Record<string, { fileName: string; mimeType: string }> = {
  identityImage: { fileName: "identity-pic.jpeg", mimeType: "image/jpeg" },
  licenseImage: { fileName: "licence-pic.jpeg", mimeType: "image/jpeg" },
  carImage: { fileName: "car-pic.jpeg", mimeType: "image/jpeg" },
  driverSelfie: { fileName: "driver-pic.jpeg", mimeType: "image/jpeg" },
  carDocuments: { fileName: "car-documents.pdf", mimeType: "application/pdf" },
};

export const useBeADriver = (existingRequestId?: string) => {
  const { uploadFile } = useUpload();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<Record<string, PickedFile>>(
    {},
  );

  const pickFileField = async (fieldName: string): Promise<string | null> => {
    const config = FILE_CONFIG[fieldName];
    if (!config) return null;

    const isImage = config.mimeType.startsWith("image/");
    const picked = isImage
      ? await pickImageFromGallery()
      : await pickDocumentFromFileSystem();
    if (!picked) return null;

    setPendingFiles((prev) => ({ ...prev, [fieldName]: picked }));
    return picked.file.uri ?? null;
  };

  const handleSubmit = async (values: DriverFormValues): Promise<boolean> => {
      setIsSubmitting(true);

      const finalValues = { ...values };

      // Subir archivos pendientes
      for (const [fieldName, pickedFile] of Object.entries(pendingFiles)) {
          const config = FILE_CONFIG[fieldName];
          if (!config) continue;

          const url = await uploadFile(
              config.fileName,
              pickedFile.file,
              config.mimeType,
          );

          if (!url) {
              Alert.alert("Error", `No se pudo subir el archivo: ${fieldName}`);
              setIsSubmitting(false);
              return false;
          }

          (finalValues as Record<string, string>)[fieldName] = url;
      }

      setPendingFiles({});

      // Preparar los parámetros para la función
      const {
          bankCode: bank_code,
          licenseNumber: license_number,
          expirationDate: expiration_date,
          brand,
          carDocuments: car_documents,
          carImage: car_image,
          color,
          model,
          plate,
          driverSelfie: driver_selfie,
          identityCard: identity_card,
          identityImage: identity_image,
          licenseImage: license_image,
          paymentPhone: payment_phone,
      } = finalValues;

      try {
          // Llamar a la función única
          const { data, error } = await supabase.rpc('create_or_update_driver_request', {
              identity_card_input: identity_card,
              license_number_input: license_number,
              expiration_date_input: expiration_date,
              plate_input: plate,
              brand_input: brand,
              model_input: model,
              color_input: color,
              payment_phone_input: payment_phone,
              license_image_input: license_image,
              car_image_input: car_image,
              identity_image_input: identity_image,
              driver_selfie_input: driver_selfie,
              car_documents_input: car_documents,
              bank_code_input: bank_code,
              request_id_input: existingRequestId || null // Pasar null si no hay ID
          });

          if (error) {
              console.log(error.message);
              Alert.alert("Error", error.message);
              return false;
          }

          // Verificar si la función retornó un error
          if (data && typeof data === 'string' && data.startsWith('Error:')) {
              Alert.alert("Error", data);
              return false;
          }

          Alert.alert(
              "Solicitud enviada",
              existingRequestId
                  ? "Tu solicitud ha sido re-enviada. Te notificaremos cuando sea revisada."
                  : "Tu solicitud para ser conductor ha sido recibida. Te notificaremos cuando sea revisada.",
          );
          console.log(data); // Mensaje de éxito con el ID
          return true;
      } catch (error) {
          console.error(error);
          Alert.alert("Error", "Ocurrió un error al enviar la solicitud");
          return false;
      } finally {
          setIsSubmitting(false);
      }
  };

  return {
    handleSubmit,
    isSubmitting,
    pickFileField,
  };
};
