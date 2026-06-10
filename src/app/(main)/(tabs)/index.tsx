import { useForm } from "@tanstack/react-form";
import * as DocumentPicker from "expo-document-picker";
import { useEffect, useState } from "react";
import { ActivityIndicator, Button, Text, View } from "react-native";
import { useAuthStore } from "@/lib/stores/auth";
import { FileSchema } from "@/lib/schemas/file";
import { FormError } from "@/components/layout/form";

const MainPage = () => {
  const { isLoading, initialize } = useAuthStore();
  const form = useForm({
    defaultValues: {
      pdfFile: null as unknown as DocumentPicker.DocumentPickerAsset,
    },
    validators: {
      onSubmit: FileSchema,
    },
    onSubmit: ({ value }) => {
      console.log(value);
    },
  });

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" />
      </View>
    );
  }
  return (
    <View className="flex-1 items-center justify-center">
      <Text className="text-neutral-50 text-2xl font-bold mb-4">
        Welcome to Flex Drive!
      </Text>
      <form.Field name="pdfFile">
        {(field) => (
          <>
            <Button
              onPress={async () => {
                console.log("NYA");
                const result = await DocumentPicker.getDocumentAsync({
                  copyToCacheDirectory: true,
                });
                if (result.canceled) {
                  return;
                }
                field.handleChange(file);
              }}
              title="Agarrar Documento"
            />
            {field.state.meta.errors.map((err) => (
              <FormError key={err?.message} err={err?.message} />
            ))}
          </>
        )}
      </form.Field>
      <Button onPress={form.handleSubmit} title="Documento" />
    </View>
  );
};

export default MainPage;
