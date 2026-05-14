export interface Profile {
  id: string;
  email?: string;
  display_name?: string;
  phone?: string;
  role?: "PASSENGER" | "DRIVER";
  is_online: boolean;
}
