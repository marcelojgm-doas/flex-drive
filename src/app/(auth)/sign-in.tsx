import SignInForm from "@/components/forms/signInForm";
import FormContainer from "@/components/layout/form";

const SignInScreen = () => {
  return (
    <FormContainer
      linkHref="/sign-up"
      alternativeText="¿No tienes una cuenta?"
      linkText="¡Regístrate!"
      title="¡Bienvenido de nuevo!"
      subtitle="Ingresa tus credenciales para continuar viajando con nosotros"
    >
      <SignInForm />
    </FormContainer>
  );
};

export default SignInScreen;
