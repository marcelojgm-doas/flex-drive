import { LinearGradient } from "expo-linear-gradient";
import type { ComponentProps, JSX, ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "@/components/ui/icon";

export const AuthFormDivider = ({ children }: { children: ReactNode }) => {
  return <View className="gap-2">{children}</View>;
};

export const AuthFormLabel = ({
  icon,
  text,
}: {
  icon?: JSX.Element;
  text: string;
}) => {
  return (
    <View className="flex-row items-center gap-2">
      {icon}
      <Text
        style={{ fontFamily: "Inter-Medium" }}
        className="text-neutral-400 text-xs uppercase tracking-wider"
      >
        {text}
      </Text>
    </View>
  );
};

type AuthFormInputProps = Pick<
  ComponentProps<typeof TextInput>,
  "keyboardType" | "placeholder" | "secureTextEntry" | "value" | "onChangeText"
> & {
  error?: boolean;
};

export const AuthFormInput = ({
  keyboardType,
  placeholder,
  secureTextEntry,
  value,
  onChangeText,
  error,
}: AuthFormInputProps) => {
  return (
    <View>
      <TextInput
        className={`w-full bg-neutral-800 text-neutral-50 p-4 rounded-2xl border ${
          error ? "border-red-500" : "border-neutral-700"
        } focus:border-primary transition-all duration-200`}
        keyboardType={keyboardType}
        placeholder={placeholder}
        placeholderTextColor="#71717a"
        secureTextEntry={secureTextEntry}
        value={value}
        onChangeText={onChangeText}
        style={{
          fontSize: 16,
          fontFamily: "Inter-Regular",
        }}
      />
    </View>
  );
};

export const AuthFormError = ({ err }: { err?: string }) => {
  if (!err) return null;

  return (
    <View className="flex-row items-center gap-1.5">
      <Icon name="alert-circle-outline" size={14} color="#ef4444" />
      <Text
        style={{ fontFamily: "Inter-Medium" }}
        className="text-error text-xs"
      >
        {err}
      </Text>
    </View>
  );
};

type AuthFormProps = Pick<
  ComponentProps<typeof TouchableOpacity>,
  "onPress" | "disabled"
>;

export const AuthForm = ({
  text,
  children,
  onPress,
  disabled,
}: { text: string; children: ReactNode } & AuthFormProps) => {
  return (
    <View className="gap-6">
      {children}
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.85}
        className="rounded-2xl overflow-hidden shadow-lg shadow-primary/20"
      >
        <LinearGradient
          colors={["#FFF48B", "#E1FF2A"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          className="py-4 items-center"
          style={{
            opacity: disabled ? 0.7 : 1,
          }}
        >
          <Text
            className="text-base tracking-wide"
            style={{ color: "#0f0f10", fontFamily: "SpaceGrotesk-SemiBold" }}
          >
            {text}

            <Icon name="arrow-forward" color="#0f0f10" size={16} />
          </Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
};

const AuthFormContainer = ({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) => {
  const { top, bottom } = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-neutral">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View
            style={{
              paddingTop: top + 40,
              paddingBottom: bottom + 40,
              paddingHorizontal: 28,
              flex: 1,
              justifyContent: "center",
            }}
          >
            <View className="mb-12">
              <View className="w-12 h-1 bg-primary rounded-full mb-4" />
              <Text
                style={{ fontFamily: "SpaceGrotesk-Bold" }}
                className="text-neutral-50 text-4xl tracking-tight"
              >
                {title}
              </Text>
              <Text
                style={{ fontFamily: "Inter-Light" }}
                className="text-neutral-300 text-xl mt-2 font-light"
              >
                {subtitle}
              </Text>
            </View>

            <View className="gap-8">{children}</View>

            <View className="mt-12 items-center">
              <View className="w-20 h-px bg-neutral-700" />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default AuthFormContainer;
