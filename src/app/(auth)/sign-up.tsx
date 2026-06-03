import SignUpForm from "@/components/forms/signUpForm";
import AuthFormContainer from "@/components/layout/authForm";

const SignUpScreen = () => {
  return (
    <AuthFormContainer
      linkHref="/sign-in"
      alternativeText="¿Ya tienes una cuenta?"
      linkText="¡Inicia sesión!"
      title="¿Eres un nuevo pasajero?"
      subtitle="¡Regístrate y empieza a viajar con nosotros hoy mismo!"
    >
      <SignUpForm />
    </AuthFormContainer>
  );
};

export default SignUpScreen;
