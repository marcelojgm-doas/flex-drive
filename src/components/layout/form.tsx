import { LinearGradient } from "expo-linear-gradient";
import { type Href, Link } from "expo-router";
import type {
  ComponentProps,
  Dispatch,
  ReactNode,
  SetStateAction,
} from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { Icon } from "@/components/ui/icon";
import type { IconName } from "@/types/icon";
import { ActivityIndicator } from "./activityIndicator";

export const FormDivider = ({ children }: { children: ReactNode }) => {
  return <View className="gap-2">{children}</View>;
};

export const FormLabel = ({
  icon,
  text,
}: {
  icon?: IconName;
  text: string;
}) => {
  return (
    <View className="flex-row items-center gap-2">
      {icon && <Icon name={icon} size={16} color="#a1a1aa" />}
      <Text className="text-neutral-400 text-xs uppercase tracking-wider font-[Inter-Medium]">
        {text}
      </Text>
    </View>
  );
};

type FormInputProps = Pick<
  ComponentProps<typeof TextInput>,
  "keyboardType" | "placeholder" | "secureTextEntry" | "value" | "onChangeText"
> & {
  error?: boolean;
  isSecure?: boolean;
  setState?: Dispatch<SetStateAction<boolean>>;
};

export const FormInput = ({
  keyboardType,
  placeholder,
  secureTextEntry,
  value,
  onChangeText,
  error,
  isSecure,
  setState,
}: FormInputProps) => {
  return (
    <View className="flex-row items-center w-full relative">
      <TextInput
        className={`w-full bg-neutral-800 text-neutral-50 p-4 rounded-2xl border text-base font-[Inter-Regular] ${
          error ? "border-red-500" : "border-neutral-700"
        } focus:border-primary transition-all duration-200`}
        keyboardType={keyboardType}
        placeholder={placeholder}
        placeholderTextColor="#71717a"
        secureTextEntry={secureTextEntry}
        value={value}
        onChangeText={onChangeText}
      />
      {isSecure && (
        <Pressable
          className="flex flex-row items-center absolute right-0 pr-4"
          onPress={() => setState((prevState) => !prevState)}
        >
          <Icon
            name={secureTextEntry ? "eye" : "eye-off"}
            size={24}
            color="#fff"
          />
        </Pressable>
      )}
    </View>
  );
};

export const FormError = ({ err }: { err?: string }) => {
  if (!err) return null;

  return (
    <View className="flex-row items-center gap-1.5">
      <Icon name="alert-circle-outline" size={14} color="#ef4444" />
      <Text className="text-error text-xs font-[Inter-Medium]">{err}</Text>
    </View>
  );
};

type FormProps = Pick<
  ComponentProps<typeof Pressable>,
  "onPress" | "disabled"
> & {
  isLoading?: boolean;
};

export const Form = ({
  text,
  children,
  onPress,
  disabled,
  isLoading,
}: { text: string; children?: ReactNode } & FormProps) => {
  return (
    <View className="gap-6">
      {children}
      <Pressable
        onPress={onPress}
        disabled={disabled || isLoading}
        className="rounded-2xl overflow-hidden"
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
            <ActivityIndicator
              size="small"
              colorClassName="accent-neutral-950"
            />
          ) : (
            <Text className="text-base tracking-wide text-neutral-950 font-[SpaceGrotesk-Bold]">
              {text}
              <Icon name="arrow-forward" color="#0f0f10" size={16} />
            </Text>
          )}
        </LinearGradient>
      </Pressable>
    </View>
  );
};

const FormContainer = ({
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
    <View className="flex-1 bg-background">
      <KeyboardAvoidingView
        className="flex"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View className="flex-1 justify-center gap-8 px-8 py-16">
            <View>
              <View className="w-12 h-1 bg-primary rounded-full mb-4" />
              <View className="gap-2">
                <Text className="text-neutral-50 text-4xl tracking-tight font-[SpaceGrotesk-Bold]">
                  {title}
                </Text>
                <Text className="text-neutral-300 text-xl font-light font-[Inter-Light]">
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
                  <Text className="text-neutral-400 text-sm font-[Inter-Medium]">
                    {alternativeText}
                  </Text>
                  <Text className="text-primary text-sm font-[Inter-SemiBold]">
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
  );
};

export default FormContainer;
