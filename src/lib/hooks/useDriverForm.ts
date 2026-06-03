import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";
import { BANKS } from "@/components/ui/bank-picker";
import { useUserStore } from "@/lib/stores/user";
import { supabase } from "@/lib/supabase";

const STORAGE_PATHS = {
  LICENSE: "driver-documents/driver-selfie",
  CAR_PHOTO: "driver-documents/car-photos",
  DRIVER_SELFIE: "driver-documents/driver-selfies",
  CAR_DOCS: "driver-documents/car-docs",
  IDENTITY_CARD: "driver-documents/identity-cards",
} as const;

const MAX_PDF_SIZE = 500 * 1024;
const IMAGE_QUALITY = 0.3;

const useImagePicker = () => {
  const [images, setImages] = useState({
    license: null as ImagePicker.ImagePickerAsset | null,
    carPhoto: null as ImagePicker.ImagePickerAsset | null,
    driverSelfie: null as ImagePicker.ImagePickerAsset | null,
    identityCard: null as ImagePicker.ImagePickerAsset | null,
  });

  const pickImage = async (
    type: keyof typeof images,
  ): Promise<ImagePicker.ImagePickerAsset | null> => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: IMAGE_QUALITY,
      base64: true,
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      setImages((prev) => ({ ...prev, [type]: asset }));
      return asset;
    }
    return null;
  };

  return { images, setImages, pickImage };
};

const useDocumentPicker = () => {
  const [document, setDocument] =
    useState<DocumentPicker.DocumentPickerAsset | null>(null);

  const pickDocument =
    async (): Promise<DocumentPicker.DocumentPickerAsset | null> => {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });

      if (!result.canceled) {
        const asset = result.assets[0];
        if (asset.size && asset.size > MAX_PDF_SIZE) {
          Alert.alert("Error", "El PDF debe pesar menos de 500KB");
          return null;
        }
        setDocument(asset);
        return asset;
      }
      return null;
    };

  return { document, setDocument, pickDocument };
};

const uploadService = {
  async uploadBase64Image(asset: ImagePicker.ImagePickerAsset, path: string) {
    if (!asset.base64) throw new Error("No base64 data available");

    const fileExt = asset.fileName?.split(".").pop()?.toLowerCase() || "jpg";
    const fileName = `${crypto.randomUUID()}.${fileExt}`;
    const { error } = await supabase.storage
      .from(path)
      .upload(fileName, decodeBase64(asset.base64), {
        contentType: asset.mimeType,
      });

    if (error) throw error;
    return getPublicUrl(path, fileName);
  },

  async uploadDocument(
    fileUri: string,
    fileName: string,
    mimeType: string,
    path: string,
  ) {
    const response = await fetch(fileUri);
    const blob = await response.blob();
    const uniqueName = `${crypto.randomUUID()}-${fileName}`;

    const { error } = await supabase.storage
      .from(path)
      .upload(uniqueName, blob, { contentType: mimeType });

    if (error) throw error;
    return getPublicUrl(path, uniqueName);
  },
};

const decodeBase64 = (base64: string) => {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
};

const getPublicUrl = (path: string, fileName: string) => {
  const {
    data: { publicUrl },
  } = supabase.storage.from(path).getPublicUrl(fileName);
  return publicUrl;
};

const validateForm = (
  images: Record<string, ImagePicker.ImagePickerAsset | null>,
  document: unknown,
) => {
  const validations = [
    {
      condition: !images.license?.base64,
      message: "Selecciona la imagen de la licencia",
    },
    {
      condition: !images.carPhoto?.base64,
      message: "Selecciona la foto del coche",
    },
    {
      condition: !images.driverSelfie?.base64,
      message: "Selecciona la selfie del conductor",
    },
    {
      condition: !images.identityCard?.base64,
      message: "Selecciona la foto de la cédula",
    },
    { condition: !document, message: "Selecciona los documentos del coche" },
  ];

  for (const validation of validations) {
    if (validation.condition) {
      Alert.alert("Error", validation.message);
      return false;
    }
  }
  return true;
};

export const useDriverForm = (form: any) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { images, pickImage } = useImagePicker();
  const { document, pickDocument } = useDocumentPicker();
  const router = useRouter();
  const { user } = useUserStore();

  const handleSubmit = async (values: Record<string, string>) => {
    console.log(values);
    if (!user) {
      Alert.alert("Error", "Usuario no autenticado");
      return;
    }

    if (!validateForm(images, document)) return;

    setIsSubmitting(true);

    try {
      const [licenseUrl, carPhotoUrl, selfieUrl, identityCardUrl, docsUrl] =
        await Promise.all([
          uploadService.uploadBase64Image(
            images.license!,
            STORAGE_PATHS.LICENSE,
          ),
          uploadService.uploadBase64Image(
            images.carPhoto!,
            STORAGE_PATHS.CAR_PHOTO,
          ),
          uploadService.uploadBase64Image(
            images.driverSelfie!,
            STORAGE_PATHS.DRIVER_SELFIE,
          ),
          uploadService.uploadBase64Image(
            images.identityCard!,
            STORAGE_PATHS.IDENTITY_CARD,
          ),
          uploadService.uploadDocument(
            document!.uri,
            document!.name || "document.pdf",
            document!.mimeType || "application/pdf",
            STORAGE_PATHS.CAR_DOCS,
          ),
        ]);

      const selectedBank = BANKS.find((b) => b.code === values.bank);

      const { error: insertError } = await supabase
        .from("driver_requests")
        .insert({
          user_id: user.id,
          license_number: values.licenseNumber,
          license_expiry: values.licenseExpiry,
          plate: values.plate,
          brand: values.brand,
          model: values.model,
          color: values.color,
          license_image_url: licenseUrl,
          car_photo_url: carPhotoUrl,
          driver_selfie_url: selfieUrl,
          car_documents_url: docsUrl,
          identity_card: values.identityCard,
          identity_card_url: identityCardUrl,
          payment_phone: values.paymentPhone,
          bank_code: values.bank,
          bank_name: selectedBank?.name || "",
          status: "pending",
        });

      if (insertError) throw insertError;

      Alert.alert(
        "Solicitud Enviada",
        "Tu solicitud ha sido enviada. Espera la aprobación del administrador.",
        [{ text: "OK", onPress: () => router.back() }],
      );
    } catch (error) {
      console.error("Submission error:", error);
      Alert.alert("Error", "Ocurrió un error al procesar la solicitud");
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    isSubmitting,
    images,
    document,
    pickImage: (type: keyof typeof images) => () => pickImage(type),
    pickDocument,
    handleSubmit: () => form.handleSubmit(handleSubmit),
  };
};
