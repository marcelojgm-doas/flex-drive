import { Picker } from "@expo/ui/community/picker";
import { DateTimePicker, Host } from "@expo/ui/jetpack-compose";
import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import { Text, View } from "react-native";
import { BANKS } from "@/lib/constants/banks";
import { DriverSchema } from "@/lib/schemas/driver";
import { fieldValidator } from "@/lib/utils/auth";
import type { DriverFormField } from "@/types/form";
import {
  AuthForm,
  AuthFormDivider,
  AuthFormError,
  AuthFormInput,
  AuthFormLabel,
} from "../layout/authForm";
import { Icon } from "../ui/icon";

const DriverFormSection = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => {
  return (
    <View className="gap-4">
      <View>
        <View className="w-12 h-1 bg-primary rounded-full mb-3" />
        <Text
          style={{ fontFamily: "Inter-Medium" }}
          className="text-neutral-400 text-xs uppercase tracking-wider"
        >
          {title}
        </Text>
      </View>
      <View className="bg-neutral-800/40 rounded-3xl p-5 gap-5 border border-neutral-800">
        {children}
      </View>
    </View>
  );
};

const DriverForm = () => {
  const fields: DriverFormField[] = [
    {
      name: "identityCard",
      validator: fieldValidator(DriverSchema.shape.identityCard),
      labelText: "CÉDULA",
      icon: "card-outline",
      keyboardType: "numeric",
      placeholder: "12345678",
    },
    {
      name: "licenseNumber",
      validator: fieldValidator(DriverSchema.shape.licenseNumber),
      labelText: "NÚMERO DE LICENCIA",
      icon: "id-card-outline",
      keyboardType: "numeric",
      placeholder: "1234567",
    },
    {
      name: "plate",
      validator: fieldValidator(DriverSchema.shape.plate),
      labelText: "PLACA",
      icon: "car-outline",
      keyboardType: "default",
      placeholder: "ABC123",
    },
    {
      name: "brand",
      validator: fieldValidator(DriverSchema.shape.brand),
      labelText: "MARCA",
      icon: "car-sport-outline",
      keyboardType: "default",
      placeholder: "Toyota",
    },
    {
      name: "model",
      validator: fieldValidator(DriverSchema.shape.model),
      labelText: "MODELO",
      icon: "car-sport-outline",
      keyboardType: "default",
      placeholder: "Corolla",
    },
    {
      name: "color",
      validator: fieldValidator(DriverSchema.shape.color),
      labelText: "COLOR",
      icon: "color-palette-outline",
      keyboardType: "default",
      placeholder: "Negro",
    },
    {
      name: "paymentPhone",
      validator: fieldValidator(DriverSchema.shape.paymentPhone),
      labelText: "TELÉFONO DE PAGO",
      icon: "phone-portrait-outline",
      keyboardType: "numeric",
      placeholder: "0412-1234567",
    },
  ];

  const [expirationDate, setExpirationDate] = useState<string>("");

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
    },
    onSubmit: async ({ value }) => {
      console.log("Driver form data:", value);
    },
  });

  return (
    <View className="gap-8">
      <DriverFormSection title="Datos Personales">
        {fields.slice(0, 2).map((f) => (
          <form.Field key={f.name} name={f.name} validators={f.validator}>
            {(field) => (
              <AuthFormDivider>
                <AuthFormLabel
                  text={f.labelText}
                  icon={<Icon name={f.icon} size={16} color="#a1a1aa" />}
                />
                <AuthFormInput
                  value={field.state.value}
                  onChangeText={field.handleChange}
                  keyboardType={f.keyboardType}
                  placeholder={f.placeholder}
                />
                {field.state.meta.errors.map((err) => (
                  <AuthFormError key={err} err={err} />
                ))}
              </AuthFormDivider>
            )}
          </form.Field>
        ))}

        <form.Field
          name="expirationDate"
          validators={fieldValidator(DriverSchema.shape.expirationDate)}
        >
          {(field) => (
            <AuthFormDivider>
              <AuthFormLabel
                text="FECHA DE VENCIMIENTO"
                icon={
                  <Icon name="calendar-outline" size={16} color="#a1a1aa" />
                }
              />
              <Host
                matchContents={{ vertical: true }}
                style={{ width: "100%" }}
              >
                <DateTimePicker
                  onDateSelected={(date) => {
                    const formatted = date.toISOString().split("T")[0];
                    setExpirationDate(formatted);
                    field.handleChange(formatted);
                  }}
                  initialDate={
                    expirationDate
                      ? new Date(expirationDate).toISOString()
                      : new Date().toISOString()
                  }
                  displayedComponents="date"
                  variant="input"
                />
              </Host>
              {field.state.meta.errors.map((err) => (
                <AuthFormError key={err} err={err} />
              ))}
            </AuthFormDivider>
          )}
        </form.Field>
      </DriverFormSection>

      <DriverFormSection title="Datos del Vehículo">
        {fields.slice(2, 6).map((f) => (
          <form.Field key={f.name} name={f.name} validators={f.validator}>
            {(field) => (
              <AuthFormDivider>
                <AuthFormLabel
                  text={f.labelText}
                  icon={<Icon name={f.icon} size={16} color="#a1a1aa" />}
                />
                <AuthFormInput
                  value={field.state.value}
                  onChangeText={field.handleChange}
                  keyboardType={f.keyboardType}
                  placeholder={f.placeholder}
                />
                {field.state.meta.errors.map((err) => (
                  <AuthFormError key={err} err={err} />
                ))}
              </AuthFormDivider>
            )}
          </form.Field>
        ))}
      </DriverFormSection>

      <DriverFormSection title="Datos de Pago">
        <form.Field
          name="bankCode"
          validators={fieldValidator(DriverSchema.shape.bankCode)}
        >
          {(field) => (
            <AuthFormDivider>
              <AuthFormLabel
                text="BANCO"
                icon={
                  <Icon name="business-outline" size={16} color="#a1a1aa" />
                }
              />
              <View className="w-full bg-neutral-800 border border-neutral-700 rounded-2xl overflow-hidden">
                <Text
                  className="px-4 py-3 text-neutral-50"
                  style={{ fontFamily: "Inter-Regular" }}
                >
                  {field.state.value
                    ? BANKS.find((b) => b.code === field.state.value)?.name ||
                      "Banco desconocido"
                    : "Selecciona un banco"}
                </Text>
                <Picker
                  selectedValue={field.state.value}
                  onValueChange={(value) => field.handleChange(String(value))}
                  style={{ width: "100%", backgroundColor: "red" }}
                >
                  {BANKS.map((b) => (
                    <Picker.Item
                      style={{
                        width: "100%",
                      }}
                      key={b.code}
                      label={`${b.code} - ${b.name}`}
                      value={b.code}
                    />
                  ))}
                </Picker>
              </View>
              {field.state.meta.errors.map((err) => (
                <AuthFormError key={err} err={err} />
              ))}
            </AuthFormDivider>
          )}
        </form.Field>

        {fields.slice(6).map((f) => (
          <form.Field key={f.name} name={f.name} validators={f.validator}>
            {(field) => (
              <AuthFormDivider>
                <AuthFormLabel
                  text={f.labelText}
                  icon={<Icon name={f.icon} size={16} color="#a1a1aa" />}
                />
                <AuthFormInput
                  value={field.state.value}
                  onChangeText={field.handleChange}
                  keyboardType={f.keyboardType}
                  placeholder={f.placeholder}
                />
                {field.state.meta.errors.map((err) => (
                  <AuthFormError key={err} err={err} />
                ))}
              </AuthFormDivider>
            )}
          </form.Field>
        ))}
      </DriverFormSection>

      <AuthForm
        text="ENVIAR SOLICITUD"
        onPress={form.handleSubmit}
        disabled={false}
      />
    </View>
  );
};

export default DriverForm;
