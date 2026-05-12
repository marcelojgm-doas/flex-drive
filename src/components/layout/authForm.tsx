import { LinearGradient } from "expo-linear-gradient";
import type { ComponentProps, JSX, ReactNode } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import { Icon } from "@/components/ui/icon";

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
      className="w-full bg-[#1C1B1C]/85 text-neutral-50 p-4 rounded-xl border border-neutral-400 focus:border-primary"
      keyboardType={keyboardType}
      placeholder={placeholder}
      placeholderTextColor="#666667"
      secureTextEntry={secureTextEntry}
      value={value}
      onChangeText={onChangeText}
    />
  );
};

export const AuthFormError = ({ err }: { err?: string }) => {
  if (!err) return null;

  return (
    <View className="flex-row items-center gap-1 mt-1">
      <Icon name="alert-circle-outline" size={14} color="#b91c1c" />
      <Text className="text-red-700 text-xs font-medium">{err}</Text>
    </View>
  );
};

type AuthFormProps = Pick<ComponentProps<typeof TouchableOpacity>, "onPress" | "disabled">;

const AuthForm = ({
  text,
  children,
  onPress,
  disabled,
}: { text: string; children: ReactNode } & AuthFormProps) => {
  return (
    <View className="gap-6">
      {children}
      <LinearGradient
        colors={["#f2ffb3", "#dfff00"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        className="rounded-xl"
        style={{
          borderRadius: 12,
          overflow: "hidden",
        }}
      >
        <TouchableOpacity
          className="p-4 items-center"
          onPress={onPress}
          disabled={disabled}
          activeOpacity={disabled ? 1 : 0.85}
        >
          <Text className="text-lg font-semibold" style={{ color: "#1a2b00" }}>
            {text}
          </Text>
        </TouchableOpacity>
      </LinearGradient>
    </View>
  );
};

export default AuthForm;
