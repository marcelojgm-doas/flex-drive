import { useForm } from "@tanstack/react-form";
import { Icon } from "@/components/ui/icon";
import { useDriverForm } from "@/lib/hooks/useDriverForm";
import { DriverSchema } from "@/lib/schemas/driver";
import { fieldValidator } from "@/lib/utils/auth";
import {
  DriverFormBankPicker,
  DriverFormButton,
  DriverFormContainer,
  DriverFormDivider,
  DriverFormDocumentPicker,
  DriverFormError,
  DriverFormImagePicker,
  DriverFormInput,
  DriverFormLabel,
} from "../layout/driverForm";

const FORM_FIELDS = [
  {
    name: "identityCard",
    label: "CÉDULA DE IDENTIDAD",
    icon: "id-card-outline",
    placeholder: "12345678",
  },
  {
    name: "licenseNumber",
    label: "NÚMERO DE LICENCIA",
    icon: "card-outline",
    placeholder: "12345678",
  },
  {
    name: "licenseExpiry",
    label: "FECHA DE VENCIMIENTO (YYYY-MM-DD)",
    icon: "calendar-outline",
    placeholder: "2025-12-31",
  },
  {
    name: "plate",
    label: "PLACA DEL COCHE",
    icon: "car-sport-outline",
    placeholder: "ABC-1234",
  },
  {
    name: "brand",
    label: "MARCA DEL COCHE",
    icon: "business-outline",
    placeholder: "Toyota",
  },
  {
    name: "model",
    label: "MODELO DEL COCHE",
    icon: "car-outline",
    placeholder: "Corolla",
  },
  {
    name: "color",
    label: "COLOR DEL COCHE",
    icon: "color-palette-outline",
    placeholder: "Negro",
  },
  {
    name: "paymentPhone",
    label: "TELÉFONO PAGO MÓVIL",
    icon: "phone-portrait-outline",
    placeholder: "0412-1234567",
  },
] as const;

const IMAGE_FIELDS = [
  {
    name: "licenseImage",
    label: "FOTO DE LA LICENCIA",
    imageType: "license" as const,
  },
  { name: "carPhoto", label: "FOTO DEL COCHE", imageType: "carPhoto" as const },
  {
    name: "identityCardImage",
    label: "FOTO DE LA CÉDULA",
    imageType: "identityCard" as const,
  },
  {
    name: "driverSelfie",
    label: "SELFIE DEL CONDUCTOR",
    imageType: "driverSelfie" as const,
  },
] as const;

const FormField = ({ field, label, icon, placeholder }: any) => (
  <DriverFormDivider>
    <DriverFormLabel
      text={label}
      icon={<Icon name={icon} size={16} color="#60a5fa" />}
    />
    <DriverFormInput
      value={field.state.value}
      onChangeText={field.handleChange}
      keyboardType="default"
      placeholder={placeholder}
      error={field.state.meta.errors.length > 0}
    />
    {field.state.meta.errors.map((err: string) => (
      <DriverFormError key={err} err={err} />
    ))}
  </DriverFormDivider>
);

const DriverForm = () => {
  const form = useForm({
    defaultValues: {
      identityCard: "",
      licenseNumber: "",
      licenseExpiry: "",
      plate: "",
      brand: "",
      model: "",
      color: "",
      paymentPhone: "",
      licenseImage: "",
      carPhoto: "",
      identityCardImage: "",
      driverSelfie: "",
      carDocuments: "",
      bank: "",
    },
  });

  const { isSubmitting, pickImage, pickDocument, handleSubmit } =
    useDriverForm(form);

  return (
    <DriverFormContainer>
      {FORM_FIELDS.map(({ name, label, icon, placeholder }) => (
        <form.Field
          key={name}
          name={name as any}
          validators={fieldValidator(
            DriverSchema.shape[name as keyof typeof DriverSchema.shape],
          )}
        >
          {(field) => (
            <FormField
              field={field}
              label={label}
              icon={icon}
              placeholder={placeholder}
            />
          )}
        </form.Field>
      ))}

      {IMAGE_FIELDS.map(({ name, label, imageType }) => (
        <form.Field
          key={name}
          name={name as any}
          validators={fieldValidator(
            DriverSchema.shape[name as keyof typeof DriverSchema.shape],
          )}
        >
          {(field) => (
            <DriverFormImagePicker
              label={label}
              value={field.state.value}
              onPress={pickImage(imageType)}
              error={field.state.meta.errors[0]}
            />
          )}
        </form.Field>
      ))}

      <form.Field
        name="bank"
        validators={fieldValidator(DriverSchema.shape.bank)}
      >
        {(field) => (
          <DriverFormBankPicker
            value={field.state.value}
            onChange={(code) => field.handleChange(code)}
            error={field.state.meta.errors[0]}
          />
        )}
      </form.Field>

      <DriverFormButton
        text="ENVIAR SOLICITUD"
        onPress={handleSubmit}
        disabled={isSubmitting}
        isLoading={isSubmitting}
      />
    </DriverFormContainer>
  );
};

export default DriverForm;
