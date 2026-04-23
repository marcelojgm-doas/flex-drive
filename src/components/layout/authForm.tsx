import { ComponentProps, JSX, ReactNode } from "react";
import { Button, Text, TextInput, View } from "react-native";

export const AuthFormLabel = ({
  icon,
  text,
}: {
  icon?: JSX.Element;
  text: string;
}) => {
  return (
    <View className="flex-row items-center gap-1">
      {icon}
      <Text className="text-neutral-200 text-xs font-semibold tracking-wider">
        {text}
      </Text>
    </View>
  );
};

type AuthFormInputProps = Pick<
  ComponentProps<typeof TextInput>,
  "keyboardType" | "placeholder" | "secureTextEntry" | "value" | "onChangeText"
>;

export const AuthFormInput = ({
  keyboardType,
  placeholder,
  secureTextEntry,
  value,
  onChangeText,
}: AuthFormInputProps) => {
  return (
    <TextInput
      className="w-full bg-[#1C1B1C] text-neutral-50 p-4 rounded-xl border border-neutral-400 focus:border-primary"
      keyboardType={keyboardType}
      placeholder={placeholder}
      placeholderTextColor="#666667"
      secureTextEntry={secureTextEntry}
      value={value}
      onChangeText={onChangeText}
    />
  );
};

const AuthForm = ({ children }: { children: ReactNode }) => {
  return <View className="gap-4">{children}</View>;
};

export default AuthForm;
