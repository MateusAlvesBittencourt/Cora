export interface CreateSpecialistPayload {
  name: string;
  email: string;
  password: string;
  user_type: "specialist";
  profile_picture?: string;
  specialist_profile: {
    specialty: string;
    description: string;
    council_number: string;
  };
}