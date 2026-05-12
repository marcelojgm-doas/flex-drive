import { useState } from "react";
import { Alert, View, TouchableOpacity, Image } from "react-native";
import AuthForm, {
  AuthFormError,
  AuthFormInput,
  AuthFormLabel,
} from "../layout/authForm";
import { Icon } from "@/components/ui/icon";
import { useForm } from "@tanstack/react-form";
import { DriverSchema } from "@/lib/schemas/driver";
import { fieldValidator } from "@/lib/utils/auth";
import { useUserStore } from "@/lib/stores/user";
import * as ImagePicker from "expo-image-picker";
import { supabase } from "@/lib/supabase";
import { decode } from "base64-arraybuffer";
import * as Crypto from "expo-crypto";
import { useRouter } from "expo-router";

const DriverForm = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [image, setImage] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const router = useRouter();
  const { user } = useUserStore();

  const form = useForm({
    defaultValues: {
      licenseNumber: "",
      licenseExpiry: "",
      plate: "",
      brand: "",
      model: "",
      color: "",
      licenseImage: "",
    },
    onSubmit: async ({ value }) => {
      if (!image?.base64) {
        Alert.alert("Error", "Por favor selecciona una imagen de tu licencia");
        return;
      }

      if (!user) {
        Alert.alert("Error", "Usuario no autenticado");
        return;
      }

      setIsSubmitting(true);

      try {
        const fileExt = image?.fileName?.split(".").pop()?.toLowerCase() || "jpg";
        const fileName = `selfie-${Crypto.randomUUID()}.${fileExt}`;
        const arrayBuffer = decode(image.base64);

        const { data, error: uploadError } = await supabase.storage
          .from("driver-documents/driver-selfie")
          .upload(fileName, arrayBuffer, {
            contentType: image.mimeType,
          });

        if (uploadError) {
          console.error("Error al subir:", uploadError);
          Alert.alert("Error", "No se pudo subir la imagen");
          setIsSubmitting(false);
          return;
        }

        const {
          data: { publicUrl },
        } = supabase.storage
          .from("driver-documents/driver-selfie")
          .getPublicUrl(fileName);

        const { error: insertError } = await supabase
          .from("driver_requests")
          .insert({
            user_id: user.id,
            license_number: value.licenseNumber,
            license_expiry: value.licenseExpiry,
            plate: value.plate,
            brand: value.brand,
            model: value.model,
            color: value.color,
            license_image_url: publicUrl,
            status: "pending",
          });

        if (insertError) {
          console.error("Error al insertar:", insertError);
          Alert.alert("Error", "No se pudo enviar la solicitud");
          setIsSubmitting(false);
          return;
        }

        Alert.alert(
          "Solicitud Enviada",
          "Tu solicitud para convertirte en conductor ha sido enviada. Espera la aprobación del administrador.",
          [{ text: "OK", onPress: () => router.back() }],
        );
      } catch (error) {
        console.error("Error:", error);
        Alert.alert("Error", "Ocurrió un error inesperado");
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled) {
      form.setFieldValue("licenseImage", result.assets[0].uri);
      setImage(result.assets[0]);
    }
  };

  return (
    <AuthForm text="CONVERTIRSE EN CONDUCTOR" onPress={form.handleSubmit} disabled={isSubmitting}>
      <form.Field
        name="licenseNumber"
        validators={fieldValidator(DriverSchema.shape.licenseNumber)}
      >
        {(field) => (
          <View className="gap-2">
            <AuthFormLabel
              text="NÚMERO DE LICENCIA"
              icon={<Icon name="card-outline" size={16} color="#99999a" />}
            />
            <AuthFormInput
              value={field.state.value}
              onChangeText={field.handleChange}
              keyboardType="default"
              placeholder="12345678"
            />
            {field.state.meta.errors.map((err) => (
              <AuthFormError key={err} err={err} />
            ))}
          </View>
        )}
      </form.Field>
      <form.Field
        name="licenseExpiry"
        validators={fieldValidator(DriverSchema.shape.licenseExpiry)}
      >
        {(field) => (
          <View className="gap-2">
            <AuthFormLabel
              text="FECHA DE VENCIMIENTO (YYYY-MM-DD)"
              icon={<Icon name="calendar-outline" size={16} color="#99999a" />}
            />
            <AuthFormInput
              value={field.state.value}
              onChangeText={field.handleChange}
              keyboardType="default"
              placeholder="2025-12-31"
            />
            {field.state.meta.errors.map((err) => (
              <AuthFormError key={err} err={err} />
            ))}
          </View>
        )}
      </form.Field>
      <form.Field
        name="plate"
        validators={fieldValidator(DriverSchema.shape.plate)}
      >
        {(field) => (
          <View className="gap-2">
            <AuthFormLabel
              text="PLACA"
              icon={<Icon name="car-sport-outline" size={16} color="#99999a" />}
            />
            <AuthFormInput
              value={field.state.value}
              onChangeText={field.handleChange}
              keyboardType="default"
              placeholder="ABC-1234"
            />
            {field.state.meta.errors.map((err) => (
              <AuthFormError key={err} err={err} />
            ))}
          </View>
        )}
      </form.Field>
      <form.Field
        name="brand"
        validators={fieldValidator(DriverSchema.shape.brand)}
      >
        {(field) => (
          <View className="gap-2">
            <AuthFormLabel
              text="MARCA"
              icon={<Icon name="business-outline" size={16} color="#99999a" />}
            />
            <AuthFormInput
              value={field.state.value}
              onChangeText={field.handleChange}
              keyboardType="default"
              placeholder="Toyota"
            />
            {field.state.meta.errors.map((err) => (
              <AuthFormError key={err} err={err} />
            ))}
          </View>
        )}
      </form.Field>
      <form.Field
        name="model"
        validators={fieldValidator(DriverSchema.shape.model)}
      >
        {(field) => (
          <View className="gap-2">
            <AuthFormLabel
              text="MODELO"
              icon={<Icon name="car-outline" size={16} color="#99999a" />}
            />
            <AuthFormInput
              value={field.state.value}
              onChangeText={field.handleChange}
              keyboardType="default"
              placeholder="Corolla"
            />
            {field.state.meta.errors.map((err) => (
              <AuthFormError key={err} err={err} />
            ))}
          </View>
        )}
      </form.Field>
      <form.Field
        name="color"
        validators={fieldValidator(DriverSchema.shape.color)}
      >
        {(field) => (
          <View className="gap-2">
            <AuthFormLabel
              text="COLOR"
              icon={
                <Icon name="color-palette-outline" size={16} color="#99999a" />
              }
            />
            <AuthFormInput
              value={field.state.value}
              onChangeText={field.handleChange}
              keyboardType="default"
              placeholder="Negro"
            />
            {field.state.meta.errors.map((err) => (
              <AuthFormError key={err} err={err} />
            ))}
          </View>
        )}
      </form.Field>
      <form.Field
        name="licenseImage"
        validators={fieldValidator(DriverSchema.shape.licenseImage)}
      >
        {(field) => (
          <View className="gap-2">
            <AuthFormLabel
              text="FOTO DE LICENCIA"
              icon={<Icon name="image-outline" size={16} color="#99999a" />}
            />
            <TouchableOpacity
              onPress={pickImage}
              className="border border-neutral-400 rounded-2xl p-4 items-center justify-center"
            >
              {field.state.value ? (
                <Image
                  source={{ uri: field.state.value }}
                  className="w-full h-40 rounded-xl"
                  resizeMode="cover"
                />
              ) : (
                <View className="flex-row items-center gap-2">
                  <Icon size={24} name="cloud-upload-outline" />
                  <Icon name="add-outline" size={20} />
                </View>
              )}
            </TouchableOpacity>
            {field.state.meta.errors.map((err) => (
              <AuthFormError key={err} err={err} />
            ))}
          </View>
        )}
      </form.Field>
    </AuthForm>
  );
};

export default DriverForm;