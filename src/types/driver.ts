export type DriverRequest = {
  id: string;
  user_id: string;
  identity_card: string;
  license_number: string;
  expiration_date: string;
  plate: string;
  brand: string;
  model: string;
  color: string;
  payment_phone: string;
  bank_code: string;
  license_image: string;
  car_image: string;
  identity_image: string;
  driver_selfie: string;
  car_documents: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  admin_notes?: string;
  created_at: string;
  profile: {
    display_name: string;
    email: string;
    phone_number: string;
    profile_picture: string | null;
  };
};
