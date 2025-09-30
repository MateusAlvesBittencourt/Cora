const API_URL = import.meta.env.VITE_API_URL;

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

export async function createSpecialist(data: CreateSpecialistPayload) {
  const response = await fetch(`${API_URL}/users/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error("Erro ao criar especialista");
  }
  return response.json();
}