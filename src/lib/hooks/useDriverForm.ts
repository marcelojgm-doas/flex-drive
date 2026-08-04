import { useState } from "react";
import { Alert } from "react-native";
import { supabase } from "@/lib/supabase";
import { pickDocumentFromFileSystem } from "@/lib/utils/documentPicker";
import { pickImageFromGallery } from "@/lib/utils/imagePicker";
import type { PickedFile } from "@/types/file";
import { useUpload } from "./useUpload";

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

  // Función auxiliar para subir archivos pendientes
  const uploadPendingFiles = async (values: DriverFormValues): Promise<DriverFormValues | null> => {
    const finalValues = { ...values };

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
        return null;
      }

      (finalValues as Record<string, string>)[fieldName] = url;
    }

    setPendingFiles({});
    return finalValues;
  };

  // Función auxiliar para llamar a la RPC
  const callDriverRPC = async (finalValues: DriverFormValues) => {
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
      request_id_input: existingRequestId || null
    });

    if (error) {
      console.log(error.message);
      Alert.alert("Error", error.message);
      return false;
    }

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
    console.log(data);
    return true;
  };

  const handleSubmit = async (values: DriverFormValues): Promise<boolean> => {
    setIsSubmitting(true);

    // Subir archivos pendientes
    const finalValues = await uploadPendingFiles(values);
    if (!finalValues) {
      setIsSubmitting(false);
      return false;
    }

    // Llamar a la RPC
    const result = await callDriverRPC(finalValues);
    setIsSubmitting(false);
    return result;
  };

  return {
    handleSubmit,
    isSubmitting,
    pickFileField,
  };
};
