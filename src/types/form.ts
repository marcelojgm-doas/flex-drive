import type { IconName } from "./icon";

type BaseAuthFormField = {
  validator: {
    onSubmit: ({ value }: { value: string }) => string[] | undefined;
  };
  labelText: string;
  icon: IconName;
  placeholder: string;
  secureTextEntry?: boolean;
};

export type SignInFormField = BaseAuthFormField & {
  name: "email" | "password";
  keyboardType: "default" | "email-address";
};

export type SignUpFormField = BaseAuthFormField & {
  name: "fullname" | "email" | "phoneNumber" | "password" | "confirmPassword";
  keyboardType: "default" | "email-address" | "numeric";
};

export type DriverFormField = BaseAuthFormField & {
  name:
    | "identityCard"
    | "licenseNumber"
    | "expirationDate"
    | "plate"
    | "brand"
    | "model"
    | "color"
    | "paymentPhone";
  keyboardType: "default" | "numeric";
};
