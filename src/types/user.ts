export type User = {
  id: string;
  display_name: string;
  email: string;
  phone: string;
  role: "PASSENGER" | "DRIVER";
  is_online: boolean;
};
