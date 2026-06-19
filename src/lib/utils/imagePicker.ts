import { File, type FileInfo } from "expo-file-system";
import {
  launchImageLibraryAsync,
  requestMediaLibraryPermissionsAsync,
} from "expo-image-picker";
import type { PickedFile } from "@/types/file";

export const pickImageFromGallery = async (): Promise<PickedFile | null> => {
  const permission = await requestMediaLibraryPermissionsAsync();
  if (!permission.granted) return null;

  const result = await launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.2,
  });

  if (result.canceled) return null;

  const expoFile = new File(result.assets[0].uri);

  return {
    file: expoFile as FileInfo,
  };
};
