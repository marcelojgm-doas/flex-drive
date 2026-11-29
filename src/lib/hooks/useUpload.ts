import type { FileInfo } from "expo-file-system";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "../stores/auth";

export const useUpload = () => {
  const user = useAuthStore((state) => state.user);

  const uploadFile = async (
    fileName: string,
    file: FileInfo,
    mimeType: string,
  ): Promise<string | null> => {
    if (!user) return null;
    console.log("HHHHH")

    const filePath = `${user.id}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("user-files")
      .upload(filePath, file, {
        contentType: mimeType,
        upsert: true,
      });

    if (uploadError) {
      console.error("Error al subir archivo:", uploadError);
      return null;
    }

    const { data: urlData } = supabase.storage
      .from("user-files")
      .getPublicUrl(filePath);
    console.log(urlData)

    return `${urlData.publicUrl}?t=${Date.now()}`;
  };

  return { uploadFile };
};
