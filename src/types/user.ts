export interface Profile {
  id: string;
  display_name: string;
  email: string;
  role: "PASSENGER" | "DRIVER" | "ADMIN";
  driver_id?: string | null;
  created_at: Date;
  updated_at: Date;
  phone_number: string;
  profile_picture: string;
}
