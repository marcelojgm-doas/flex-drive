import { Picker } from "@expo/ui/community/picker";
import { useForm } from "@tanstack/react-form";
import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { Avatar } from "@/components/ui/avatar";
import { BANKS } from "@/constants/banks";
import { type DriverFormValues, useBeADriver } from "@/lib/hooks/useDriverForm";
import { DriverSchema } from "@/lib/schemas/driver";
import type { IconName } from "@/types/icon";
import { FormDivider, FormError, FormInput, FormLabel } from "../layout/form";
import { Icon } from "../ui/icon";

type DriverTextField = {
  name: keyof DriverFormValues;
  labelText: string;
  icon: IconName;
  placeholder: string;
  keyboardType: "default" | "numeric" | "phone-pad";
};

type DriverFileField = {
  name: keyof DriverFormValues;
  labelText: string;
  icon: IconName;
  isImage: boolean;
};

const textFields: DriverTextField[] = [
  {
    name: "identityCard",
    labelText: "CÉDULA DE IDENTIDAD",
    icon: "card-outline",
    placeholder: "12345678",
    keyboardType: "numeric",
  },
  {
    name: "licenseNumber",
    labelText: "NÚMERO DE LICENCIA",
    icon: "id-card-outline",
    placeholder: "L-1234567",
    keyboardType: "default",
  },
  {
    name: "expirationDate",
    labelText: "FECHA DE VENCIMIENTO",
    icon: "calendar-outline",
    placeholder: "2026-12-31",
    keyboardType: "default",
  },
  {
    name: "plate",
    labelText: "PLACA",
    icon: "grid-outline",
    placeholder: "ABC123",
    keyboardType: "default",
  },
  {
    name: "brand",
    labelText: "MARCA",
    icon: "car-outline",
    placeholder: "Toyota",
    keyboardType: "default",
  },
  {
    name: "model",
    labelText: "MODELO",
    icon: "car-sport-outline",
    placeholder: "Corolla",
    keyboardType: "default",
  },
  {
    name: "color",
    labelText: "COLOR",
    icon: "color-palette-outline",
    placeholder: "Rojo",
    keyboardType: "default",
  },
  {
    name: "paymentPhone",
    labelText: "TELÉFONO DE PAGO",
    icon: "phone-portrait-outline",
    placeholder: "0412-1234567",
    keyboardType: "phone-pad",
  },
];

const fileFields: DriverFileField[] = [
  {
    name: "licenseImage",
    labelText: "FOTO DE LA LICENCIA",
    icon: "camera-outline",
    isImage: true,
  },
  {
    name: "carImage",
    labelText: "FOTO DEL VEHÍCULO",
    icon: "camera-outline",
    isImage: true,
  },
  {
    name: "identityImage",
    labelText: "FOTO DE LA CÉDULA",
    icon: "camera-outline",
    isImage: true,
  },
  {
    name: "driverSelfie",
    labelText: "SELFIE DEL CONDUCTOR",
    icon: "camera-outline",
    isImage: true,
  },
  {
    name: "carDocuments",
    labelText: "DOCUMENTOS DEL VEHÍCULO",
    icon: "document-outline",
    isImage: false,
  },
];

const FormSection = ({
  icon,
  title,
  children,
}: {
  icon: IconName;
  title: string;
  children: ReactNode;
}) => (
  <View className="bg-neutral-800/20 rounded-2xl p-5 gap-4">
    <View className="flex-row items-center gap-3 mb-1">
      <View className="w-0.5 h-5 bg-primary rounded-full" />
      <Icon name={icon} size={16} color="#dfff00" />
      <Text
        style={{ fontFamily: "Inter-Medium" }}
        className="text-neutral-400 text-xs uppercase tracking-wider"
      >
        {title}
      </Text>
    </View>
    {children}
  </View>
);

const DriverForm = () => {
  const { handleSubmit, isSubmitting, uploadFileField, uploadingFile } =
    useBeADriver();

  const form = useForm({
    defaultValues: {
      identityCard: "",
      licenseNumber: "",
      expirationDate: "",
      plate: "",
      brand: "",
      model: "",
      color: "",
      paymentPhone: "",
      bankCode: "",
      licenseImage: "",
      carImage: "",
      identityImage: "",
      driverSelfie: "",
      carDocuments: "",
    } satisfies DriverFormValues,
    validators: {
      onSubmit: DriverSchema,
    },
    onSubmit: async ({ value }) => {
      const success = await handleSubmit(value);
      if (success) {
        form.reset();
      }
    },
  });

  const renderTextField = (f: DriverTextField) => (
    <form.Field key={f.name} name={f.name}>
      {(field) => (
        <FormDivider>
          <FormLabel
            text={f.labelText}
            icon={<Icon name={f.icon} size={16} color="#a1a1aa" />}
          />
          <FormInput
            value={field.state.value}
            onChangeText={field.handleChange}
            keyboardType={f.keyboardType}
            placeholder={f.placeholder}
          />
          {field.state.meta.errors.map((err) => (
            <FormError key={err?.message} err={err?.message} />
          ))}
        </FormDivider>
      )}
    </form.Field>
  );

  const renderFileField = (f: DriverFileField) => (
    <form.Field key={f.name} name={f.name}>
      {(field) => (
        <FormDivider>
          <FormLabel
            text={f.labelText}
            icon={<Icon name={f.icon} size={16} color="#a1a1aa" />}
          />
          {field.state.value ? (
            <View className="flex-row items-center gap-3 p-3 rounded-xl bg-neutral-800 border border-neutral-700">
              {f.isImage ? (
                <Avatar uri={field.state.value} name={f.labelText} size={48} />
              ) : (
                <View className="size-12 rounded-xl bg-neutral-700 items-center justify-center">
                  <Icon
                    name="document-text-outline"
                    size={22}
                    color="#a1a1aa"
                  />
                </View>
              )}
              <View className="flex-1">
                <Text
                  style={{ fontFamily: "Inter-Medium" }}
                  className="text-neutral-50 text-sm"
                  numberOfLines={1}
                >
                  {f.labelText}
                </Text>
                <Text
                  style={{ fontFamily: "Inter-Regular" }}
                  className="text-neutral-500 text-xs mt-0.5"
                >
                  Subido correctamente
                </Text>
              </View>
              <Pressable
                onPress={async () => {
                  const url = await uploadFileField(f.name);
                  if (url) field.handleChange(url);
                }}
                disabled={uploadingFile === f.name}
              >
                <Icon name="refresh-outline" size={18} color="#dfff00" />
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={async () => {
                console.log("HOLS");
                console.log(field.state.value);
                const url = await uploadFileField(f.name);
                console.log(url);
                if (url) field.handleChange(url);
              }}
              disabled={uploadingFile === f.name}
              className="flex-row items-center gap-3 p-4 rounded-xl border-2 border-dashed border-neutral-600"
            >
              <View className="size-10 rounded-full bg-neutral-700 items-center justify-center">
                {uploadingFile === f.name ? (
                  <View className="size-5 rounded-full border-2 border-primary border-t-transparent" />
                ) : (
                  <Icon name={f.icon} size={18} color="#a1a1aa" />
                )}
              </View>
              <View className="flex-1">
                <Text
                  style={{ fontFamily: "Inter-Medium" }}
                  className="text-neutral-400 text-sm"
                >
                  {uploadingFile === f.name
                    ? "Subiendo..."
                    : "Tocar para seleccionar"}
                </Text>
              </View>
              <Icon name="chevron-forward-outline" size={16} color="#52525b" />
            </Pressable>
          )}
          {field.state.meta.errors.map((err) => (
            <FormError key={err?.message} err={err?.message} />
          ))}
        </FormDivider>
      )}
    </form.Field>
  );

  return (
    <View className="gap-6 pb-10">
      <FormSection icon="person-outline" title="DATOS PERSONALES">
        {renderTextField(textFields.find((f) => f.name === "identityCard")!)}
      </FormSection>

      <FormSection icon="car-sport-outline" title="DETALLES DEL VEHÍCULO">
        {textFields
          .filter((f) =>
            [
              "licenseNumber",
              "expirationDate",
              "plate",
              "brand",
              "model",
              "color",
            ].includes(f.name),
          )
          .map(renderTextField)}
      </FormSection>

      <FormSection icon="card-outline" title="DATOS DE PAGO">
        {renderTextField(textFields.find((f) => f.name === "paymentPhone")!)}

        <form.Field name="bankCode">
          {(field) => (
            <FormDivider>
              <FormLabel
                text="BANCO"
                icon={
                  <Icon name="business-outline" size={16} color="#a1a1aa" />
                }
              />
              <Picker
                selectedValue={field.state.value || undefined}
                onValueChange={(value: string) => field.handleChange(value)}
                style={{
                  backgroundColor: "#2a2a2e",
                  borderRadius: 16,
                }}
              >
                <Picker.Item label="Selecciona un banco..." value="" />
                {BANKS.map((bank) => (
                  <Picker.Item
                    key={bank.code}
                    label={bank.name}
                    value={bank.code}
                  />
                ))}
              </Picker>
              {field.state.meta.errors.map((err) => (
                <FormError key={err?.message} err={err?.message} />
              ))}
            </FormDivider>
          )}
        </form.Field>
      </FormSection>

      <FormSection icon="cloud-upload-outline" title="SUBIDAS DE ARCHIVOS">
        {fileFields.map(renderFileField)}
      </FormSection>

      <form.Subscribe
        selector={(state) => [state.canSubmit, state.isSubmitting]}
      >
        {([canSubmit]) => (
          <Pressable
            onPress={form.handleSubmit}
            disabled={!canSubmit || isSubmitting}
            className="rounded-2xl overflow-hidden shadow-lg shadow-primary/20"
            style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
          >
            <View
              className="py-4 items-center"
              style={{
                opacity: !canSubmit || isSubmitting ? 0.7 : 1,
                backgroundColor: "#E1FF2A",
              }}
            >
              {isSubmitting ? (
                <View className="size-5 rounded-full border-2 border-neutral-950 border-t-transparent" />
              ) : (
                <Text
                  className="text-base tracking-wide"
                  style={{
                    color: "#0f0f10",
                    fontFamily: "SpaceGrotesk-SemiBold",
                  }}
                >
                  ENVIAR SOLICITUD{"  "}
                  <Icon name="arrow-forward" color="#0f0f10" size={16} />
                </Text>
              )}
            </View>
          </Pressable>
        )}
      </form.Subscribe>
    </View>
  );
};

export default DriverForm;
