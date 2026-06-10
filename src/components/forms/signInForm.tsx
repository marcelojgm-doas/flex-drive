import { useForm } from "@tanstack/react-form";
import { useSignIn } from "@/lib/hooks/useAuthForm";
import { SignInSchema } from "@/lib/schemas/auth";
import type { FormField } from "@/types/form";
import {
  Form,
  FormDivider,
  FormError,
  FormInput,
  FormLabel,
} from "../layout/form";
import { Icon } from "../ui/icon";

const SignInForm = () => {
  const { handleSignIn, isSubmitting } = useSignIn();
  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    validators: {
      onSubmit: SignInSchema,
    },
    onSubmit: async ({ value }) => {
      await handleSignIn(value);
    },
  });

  const fields: (FormField & { name: keyof typeof form.state.values })[] = [
    {
      name: "email",
      labelText: "CORREO ELECTRÓNICO",
      icon: "mail-outline",
      keyboardType: "email-address",
      placeholder: "nombre@gmail.com",
    },
    {
      name: "password",
      labelText: "CONTRASEÑA",
      icon: "key-outline",
      keyboardType: "default",
      placeholder: "••••••••",
      secureTextEntry: true,
    },
  ];

  return (
    <Form
      onPress={form.handleSubmit}
      text="INICIAR SESIÓN"
      isLoading={isSubmitting}
      disabled={isSubmitting}
    >
      {fields.map((f) => (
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
                secureTextEntry={f.secureTextEntry}
              />
              {field.state.meta.errors.map((err) => (
                <FormError key={err?.message} err={err?.message} />
              ))}
            </FormDivider>
          )}
        </form.Field>
      ))}
    </Form>
  );
};

export default SignInForm;
