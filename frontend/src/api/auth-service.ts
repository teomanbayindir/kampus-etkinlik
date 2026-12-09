import { api } from "./client";
import type { User } from "../types/user";

// POST /auth/register → 201 { _id, name, email }
export async function register(name: string, email: string, password: string) {
  const { data } = await api.post<User>("/auth/register", { name, email, password });
  return data;
}

// POST /auth/login → 200 { token, user }
export async function login(email: string, password: string) {
  const { data } = await api.post<{ token: string; user: User }>("/auth/login", { email, password });
  return data;
}

// GET /auth/me → token sahibi (token interceptor'dan gelir)
export async function getCurrentUser() {
  const { data } = await api.get<User>("/auth/me");
  return data;
}
