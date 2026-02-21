import api from "../lib/api";

export type UserDto = {
  id: number;
  ime: string;
  prezime: string;
  email: string;
  uloga: string;
};

export type UserUpdateDto = {
  ime: string;
  prezime: string;
  email: string;
  newPassword?: string;
  confirmNewPassword?: string;
};

export async function getMe() {
  const { data } = await api.get<UserDto>("/api/Users/me");
  return data;
}

export async function updateMe(payload: UserUpdateDto) {
  const { data } = await api.put<UserDto>("/api/Users/me", payload);
  return data;
}
