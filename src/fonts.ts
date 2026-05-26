import {
  Inter_300Light,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import {
  SpaceGrotesk_300Light,
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
} from "@expo-google-fonts/space-grotesk";
import { useFonts } from "expo-font";

export const customFonts = {
  "SpaceGrotesk-Light": SpaceGrotesk_300Light,
  "SpaceGrotesk-Regular": SpaceGrotesk_400Regular,
  "SpaceGrotesk-Medium": SpaceGrotesk_500Medium,
  "SpaceGrotesk-SemiBold": SpaceGrotesk_600SemiBold,
  "SpaceGrotesk-Bold": SpaceGrotesk_700Bold,
  "Inter-Light": Inter_300Light,
  "Inter-Regular": Inter_400Regular,
  "Inter-Medium": Inter_500Medium,
  "Inter-SemiBold": Inter_600SemiBold,
  "Inter-Bold": Inter_700Bold,
};

export const useCustomFonts = () => {
  const [loaded, error] = useFonts(customFonts);
  return { loaded, error };
};
