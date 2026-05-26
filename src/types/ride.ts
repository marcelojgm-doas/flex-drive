export type RideStatus =
  | "requested"
  | "accepted"
  | "arrived"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface Ride {
  id: string;
  passenger_id: string;
  driver_id: string;
  pickup_latitude: number;
  pickup_longitude: number;
  status: RideStatus;
  created_at: string;
  updated_at: string;
}

export interface Rating {
  id: string;
  ride_id: string;
  passenger_id: string;
  driver_id: string;
  rating: number;
  created_at: string;
}
