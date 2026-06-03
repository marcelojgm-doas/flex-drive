import { LinearGradient } from "expo-linear-gradient";
import type { ComponentProps, JSX, ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { Image } from "expo-image";
import { BankPicker } from "@/components/ui/bank-picker";
import { Icon } from "@/components/ui/icon";

export const DriverFormDivider = ({ children }: { children: ReactNode }) => {
  return <View className="gap-2">{children}</View>;
};

export const DriverFormBankPicker = ({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (code: string) => void;
  error?: string;
}) => {
  return (
    <DriverFormDivider>
      <DriverFormLabel
        text="BANCO PARA PAGO MÓVIL"
        icon={<Icon name="business-outline" size={16} color="#60a5fa" />}
      />
      <BankPicker value={value} onChange={onChange} />
      {error && <DriverFormError err={error} />}
    </DriverFormDivider>
  );
};

export const DriverFormLabel = ({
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

type DriverFormInputProps = Pick<
  ComponentProps<typeof TextInput>,
  "keyboardType" | "placeholder" | "secureTextEntry" | "value" | "onChangeText"
> & {
  error?: boolean;
};

export const DriverFormInput = ({
  keyboardType,
  placeholder,
  secureTextEntry,
  value,
  onChangeText,
  error,
}: DriverFormInputProps) => {
  return (
    <View>
      <TextInput
        className={`w-full bg-neutral-800 text-neutral-50 p-4 rounded-2xl border ${
          error ? "border-red-500" : "border-neutral-700"
        } focus:border-info transition-all duration-200`}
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

export const DriverFormError = ({ err }: { err?: string }) => {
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

export const DriverFormImagePicker = ({
  label,
  value,
  onPress,
  error,
}: {
  label: string;
  value: string;
  onPress: () => void;
  error?: string;
}) => {
  return (
    <View className="gap-2">
      <DriverFormLabel
        text={label}
        icon={<Icon name="image-outline" size={16} color="#60a5fa" />}
      />
      <Pressable
        onPress={onPress}
        className={`rounded-2xl border-2 border-dashed p-4 items-center justify-center ${
          error ? "border-red-500" : "border-info/30"
        }`}
        style={({ pressed }) => [{ minHeight: 120 }, { opacity: pressed ? 0.8 : 1 }]}
      >
        {value ? (
          <Image
            source={{ uri: value }}
            className="w-full h-32 rounded-xl"
            contentFit="cover"
          />
        ) : (
          <View className="items-center gap-2">
            <View className="w-10 h-10 rounded-full bg-info/20 items-center justify-center">
              <Icon name="cloud-upload-outline" size={22} color="#60a5fa" />
            </View>
            <Text
              style={{ fontFamily: "Inter-Medium" }}
              className="text-neutral-400 text-sm"
            >
              Toca para seleccionar imagen
            </Text>
          </View>
        )}
      </Pressable>
      {error && <DriverFormError err={error} />}
    </View>
  );
};

export const DriverFormDocumentPicker = ({
  value,
  fileName,
  onPress,
  error,
}: {
  value: string;
  fileName?: string;
  onPress: () => void;
  error?: string;
}) => {
  return (
    <Pressable
      onPress={onPress}
      className={`rounded-2xl border-2 border-dashed p-4 items-center justify-center ${
        error ? "border-red-500" : "border-info/30"
      }`}
      style={({ pressed }) => [{ minHeight: 100 }, { opacity: pressed ? 0.8 : 1 }]}
    >
      {value ? (
        <View className="items-center gap-2">
          <View className="w-10 h-10 rounded-full bg-info/20 items-center justify-center">
            <Icon name="document-text-outline" size={22} color="#60a5fa" />
          </View>
          <Text
            style={{ fontFamily: "Inter-Medium" }}
            className="text-neutral-200 text-sm text-center"
          >
            {fileName || "Documento seleccionado"}
          </Text>
          <Text
            style={{ fontFamily: "Inter-Regular" }}
            className="text-neutral-500 text-xs"
          >
            Toca para cambiar
          </Text>
        </View>
      ) : (
        <View className="items-center gap-2">
          <View className="w-10 h-10 rounded-full bg-info/20 items-center justify-center">
            <Icon name="cloud-upload-outline" size={22} color="#60a5fa" />
          </View>
          <Text
            style={{ fontFamily: "Inter-Medium" }}
            className="text-neutral-400 text-sm"
          >
            Toca para seleccionar PDF
          </Text>
          <Text
            style={{ fontFamily: "Inter-Regular" }}
            className="text-neutral-500 text-xs"
          >
            Máximo 500KB
          </Text>
        </View>
      )}
    </Pressable>
  );
};

export const DriverFormButton = ({
  text,
  onPress,
  disabled,
  isLoading,
}: {
  text: string;
  onPress: () => void;
  disabled?: boolean;
  isLoading?: boolean;
}) => {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || isLoading}
      className="rounded-2xl overflow-hidden shadow-lg shadow-info/20"
      style={({ pressed }) => ({ opacity: pressed && !disabled && !isLoading ? 0.85 : 1 })}
    >
      <LinearGradient
        colors={["#3B82F6", "#1D4ED8"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        className="py-4 items-center"
        style={{
          opacity: disabled || isLoading ? 0.7 : 1,
        }}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color="#ffffff" />
        ) : (
          <View className="flex-row items-center gap-2">
            <Text
              className="text-base tracking-wide"
              style={{ color: "#ffffff", fontFamily: "SpaceGrotesk-SemiBold" }}
            >
              {text}
            </Text>
            <Icon name="arrow-forward" color="#ffffff" size={16} />
          </View>
        )}
      </LinearGradient>
    </Pressable>
  );
};

export const DriverFormContainer = ({ children }: { children: ReactNode }) => {
  return (
    <View className="bg-neutral-800 rounded-3xl p-6 border border-neutral-700 gap-6 shadow-lg shadow-black/30">
      {children}
    </View>
  );
};
