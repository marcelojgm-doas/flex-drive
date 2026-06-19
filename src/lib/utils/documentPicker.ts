import { getDocumentAsync } from "expo-document-picker";
import { File, type FileInfo } from "expo-file-system";
import type { PickedFile } from "@/types/file";

export const pickDocumentFromFileSystem =
  async (): Promise<PickedFile | null> => {
    const result = await getDocumentAsync({
      type: "application/pdf",
    });
    if (result.canceled) return null;

    const expoFile = new File(result.assets[0].uri);

    return {
      file: expoFile as FileInfo,
    };
  };
