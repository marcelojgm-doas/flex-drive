import SignInForm from "@/components/forms/SignInForm";
import AuthFormContainer from "@/components/layout/authForm";

const SignInScreen = () => {
  return (
    <AuthFormContainer
      linkHref="/sign-up"
      alternativeText="¿No tienes una cuenta?"
      linkText="¡Regístrate!"
      title="¡Bienvenido de nuevo!"
      subtitle="Ingresa tus credenciales para continuar viajando con nosotros"
    >
      <SignInForm />
    </AuthFormContainer>
  );
};

export default SignInScreen;
