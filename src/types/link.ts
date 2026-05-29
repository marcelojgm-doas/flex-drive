import type { Href } from "expo-router";
import type { IconName } from "./icon";

export type ProfileLinkProps = {
  label: string;
  icon: IconName;
  path: Href;
};
