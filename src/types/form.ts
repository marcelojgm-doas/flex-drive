import type { ComponentProps } from "react";
import type { TextInput } from "react-native";
import type { IconName } from "./icon";

export type FormField = {
  labelText: string;
  icon: IconName;
  placeholder: string;
  secureTextEntry?: boolean;
  keyboardType: ComponentProps<typeof TextInput>["keyboardType"];
};
