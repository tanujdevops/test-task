export type BookingStatus = "confirmed" | "pending" | "cancelled";

export type AgencyRow = {
  created_at: string;
  id: string;
  name: string;
  owner_id: string;
};

export type BookingRow = {
  activity_name: string;
  agency_id: string;
  amount: number;
  booking_ref: string;
  client_name: string;
  created_at: string;
  id: string;
  status: BookingStatus;
  travel_date: string;
};

export type Database = {
  public: {
    CompositeTypes: Record<string, never>;
    Enums: {
      booking_status: BookingStatus;
    };
    Functions: Record<string, never>;
    Tables: {
      agencies: {
        Insert: {
          created_at?: string;
          id?: string;
          name: string;
          owner_id: string;
        };
        Relationships: [];
        Row: AgencyRow;
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
          owner_id?: string;
        };
      };
      bookings: {
        Insert: {
          activity_name: string;
          agency_id: string;
          amount: number;
          booking_ref?: string;
          client_name: string;
          created_at?: string;
          id?: string;
          status: BookingStatus;
          travel_date: string;
        };
        Relationships: [];
        Row: BookingRow;
        Update: {
          activity_name?: string;
          agency_id?: string;
          amount?: number;
          booking_ref?: string;
          client_name?: string;
          created_at?: string;
          id?: string;
          status?: BookingStatus;
          travel_date?: string;
        };
      };
    };
    Views: Record<string, never>;
  };
};
