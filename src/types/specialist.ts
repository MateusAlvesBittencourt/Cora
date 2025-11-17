export interface SpecialistProfile {
  specialty: string;
  description: string;
  council_number: string;
}

export interface Specialist {
  user_id: string;
  name: string;
  email?: string;
  profile_picture?: string | null;
  specialist_profile: SpecialistProfile;
}

export interface SpecialistsListResponse {
  data: Specialist[];
  nextCursor: string | null;
}
