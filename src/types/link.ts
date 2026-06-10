import type { Href } from "expo-router";
import type { IconName } from "./icon";

export interface ProfileLinkProps {
  label: string;
  icon: IconName;
  path: Href;
}
