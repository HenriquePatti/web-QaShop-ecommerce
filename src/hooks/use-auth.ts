"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";
import type { AuthResponse } from "@/types/api";

interface LoginInput {
  email: string;
  password: string;
}

interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export function useLogin() {
  const setSession = useAuthStore((s) => s.setSession);
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: LoginInput) =>
      api.post<AuthResponse>("/auth/login", input),
    onSuccess: (data) => {
      // Limpa o cache do estado anterior (anônimo ou outro usuário) para
      // que toda query refaça o fetch já autenticada como o novo usuário.
      queryClient.clear();
      setSession(data);
      toast.success(`Bem-vindo(a), ${data.user.name}!`);
    },
    onError: (err: unknown) => {
      const msg =
        err instanceof ApiError ? err.message : "Falha ao fazer login";
      toast.error(msg);
    },
    meta: { router },
  });
}

export function useRegister() {
  const setSession = useAuthStore((s) => s.setSession);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: RegisterInput) =>
      api.post<AuthResponse>("/auth/register", input),
    onSuccess: (data) => {
      queryClient.clear();
      setSession(data);
      toast.success("Conta criada com sucesso!");
    },
    onError: (err: unknown) => {
      const msg =
        err instanceof ApiError ? err.message : "Falha ao criar conta";
      toast.error(msg);
    },
  });
}

export function useLogout() {
  const logout = useAuthStore((s) => s.logout);
  const router = useRouter();
  const queryClient = useQueryClient();
  return () => {
    logout();
    queryClient.clear();
    toast.info("Sessão encerrada");
    router.replace("/login");
  };
}
