import SignUpForm from "@/components/forms/SignUpForm";
import AuthFormContainer from "@/components/layout/authForm";

const SignUpScreen = () => {
  return (
    <AuthFormContainer
      title="¿Eres un nuevo pasajero?"
      subtitle="¡Regístrate y empieza a viajar con nosotros hoy mismo!"
    >
      <SignUpForm />
    </AuthFormContainer>
  );
};

export default SignUpScreen;
