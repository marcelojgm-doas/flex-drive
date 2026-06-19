import { useState } from "react";
import { Alert } from "react-native";
import { supabase } from "@/lib/supabase";
import { pickDocumentFromFileSystem } from "@/lib/utils/documentPicker";
import { pickImageFromGallery } from "@/lib/utils/imagePicker";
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

export const useBeADriver = () => {
  const user = useAuthStore((state) => state.user);
  const { uploadFile } = useUpload();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingFile, setUploadingFile] = useState<string | null>(null);

  const uploadFileField = async (fieldName: string): Promise<string | null> => {
    const config = FILE_CONFIG[fieldName];
    console.log("PEO");
    if (!config) return null;

    console.log(config);
    const isImage = config.mimeType === "image/jpeg";
    const picked = isImage
      ? await pickImageFromGallery()
      : await pickDocumentFromFileSystem();
    console.log(picked);
    if (!picked) return null;

    setUploadingFile(fieldName);
    const url = await uploadFile(config.fileName, picked.file, config.mimeType);
    console.log(url);
    setUploadingFile(null);
    return url;
  };

  const handleSubmit = async (values: DriverFormValues): Promise<boolean> => {
    setIsSubmitting(true);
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
    } = values;

    try {
      const { error } = await supabase.from("driver_requests").insert({
        user_id: user?.id,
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
        status: "PENDING",
      });

      if (error) {
        console.log(error.message);
        Alert.alert("Error", error.message);
        return false;
      }

      Alert.alert(
        "Solicitud enviada",
        "Tu solicitud para ser conductor ha sido recibida. Te notificaremos cuando sea revisada.",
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
    uploadFileField,
    uploadingFile,
  };
};
