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
  const user = useAuthStore((state) => state.user);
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

    const payload = {
      bank_code,
      license_image,
      license_number,
      expiration_date,
      brand,
      car_documents,
      car_image,
      color,
      model,
      plate,
      driver_selfie,
      identity_card,
      identity_image,
      payment_phone,
      status: "PENDING" as const,
      ...(existingRequestId ? { admin_notes: null } : { user_id: user?.id }),
    };

    try {
      let error;

      if (existingRequestId) {
        ({ error } = await supabase
          .from("driver_requests")
          .update(payload)
          .eq("id", existingRequestId));
      } else {
        ({ error } = await supabase.from("driver_requests").insert(payload));
      }

      if (error) {
        console.log(error.message);
        Alert.alert("Error", error.message);
        return false;
      }

      Alert.alert(
        "Solicitud enviada",
        existingRequestId
          ? "Tu solicitud ha sido re-enviada. Te notificaremos cuando sea revisada."
          : "Tu solicitud para ser conductor ha sido recibida. Te notificaremos cuando sea revisada.",
      );
      return true;
    } catch {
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
