import SignUpForm from "@/components/forms/signUpForm";
import FormContainer from "@/components/layout/form";

const SignUpScreen = () => {
  return (
    <FormContainer
      linkHref="/sign-in"
      alternativeText="¿Ya tienes una cuenta?"
      linkText="¡Inicia sesión!"
      title="¿Eres un nuevo pasajero?"
      subtitle="¡Regístrate y empieza a viajar con nosotros hoy mismo!"
    >
      <SignUpForm />
    </FormContainer>
  );
};

export default SignUpScreen;
