import { LinearGradient } from "expo-linear-gradient";
import { type Href, Link } from "expo-router";
import type { ComponentProps, JSX, ReactNode } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { Icon } from "@/components/ui/icon";
import { SafeAreaView } from "react-native-safe-area-context";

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
  ComponentProps<typeof Pressable>,
  "onPress" | "disabled"
> & {
  isLoading?: boolean;
};

export const AuthForm = ({
  text,
  children,
  onPress,
  disabled,
  isLoading,
}: { text: string; children?: ReactNode } & AuthFormProps) => {
  return (
    <View className="gap-6">
      {children}
      <Pressable
        onPress={onPress}
        disabled={disabled || isLoading}
        className="rounded-2xl overflow-hidden shadow-lg shadow-primary/20"
        style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      >
        <LinearGradient
          colors={["#FFF48B", "#E1FF2A"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          className="py-4 items-center"
          style={{
            opacity: disabled || isLoading ? 0.7 : 1,
          }}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="#0f0f10" />
          ) : (
            <Text
              className="text-base tracking-wide"
              style={{ color: "#0f0f10", fontFamily: "SpaceGrotesk-SemiBold" }}
            >
              {text}
              <Icon name="arrow-forward" color="#0f0f10" size={16} />
            </Text>
          )}
        </LinearGradient>
      </Pressable>
    </View>
  );
};

const AuthFormContainer = ({
  title,
  subtitle,
  children,
  linkHref,
  alternativeText,
  linkText,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  linkHref: Href;
  alternativeText: string;
  linkText: string;
}) => {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#1c1c1e" }}>
      <View className="flex-1">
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
                paddingVertical: 80,
                paddingHorizontal: 30,
                flex: 1,
                justifyContent: "center",
                gap: 32,
              }}
            >
              <View>
                <View className="w-12 h-1 bg-primary rounded-full mb-4" />
                <View className="gap-2">
                  <Text
                    style={{ fontFamily: "SpaceGrotesk-Bold" }}
                    className="text-neutral-50 text-4xl tracking-tight"
                  >
                    {title}
                  </Text>
                  <Text
                    style={{ fontFamily: "Inter-Light" }}
                    className="text-neutral-300 text-xl font-light"
                  >
                    {subtitle}
                  </Text>
                </View>
              </View>

              <View className="gap-8">{children}</View>

              <View className="items-center">
                <View className="w-20 h-px bg-neutral-700" />
              </View>

              <View className="items-center gap-6">
                <Link href={linkHref} asChild>
                  <Pressable
                    className="flex-row items-center gap-2 py-2 px-4 rounded-full bg-neutral-800/50"
                    style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
                  >
                    <Text
                      style={{ fontFamily: "Inter-Medium" }}
                      className="text-neutral-400 text-sm"
                    >
                      {alternativeText}
                    </Text>
                    <Text
                      style={{ fontFamily: "Inter-SemiBold" }}
                      className="text-primary text-sm"
                    >
                      {linkText}
                    </Text>
                    <Icon
                      name="arrow-forward-outline"
                      size={16}
                      color="#dfff00"
                    />
                  </Pressable>
                </Link>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </SafeAreaView>
  );
};

export default AuthFormContainer;
