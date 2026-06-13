"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRegister } from "@/hooks/use-auth";

const schema = z
  .object({
    name: z.string().min(1, "Informe seu nome").max(100, "Máximo de 100 caracteres"),
    email: z
      .string()
      .email("Informe um e-mail válido")
      .max(254, "E-mail muito longo (máximo de 254 caracteres)"),
    password: z
      .string()
      .min(8, "Mínimo de 8 caracteres")
      .max(64, "Máximo de 64 caracteres")
      .refine((p) => /[A-Z]/.test(p), "Inclua pelo menos 1 letra maiúscula")
      .refine((p) => /[0-9]/.test(p), "Inclua pelo menos 1 número"),
    confirm: z.string().min(1, "Confirme a senha"),
  })
  .refine((d) => d.password === d.confirm, {
    path: ["confirm"],
    message: "As senhas não coincidem",
  });

type RegisterInput = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const reg = useRegister();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: RegisterInput) => {
    try {
      await reg.mutateAsync({
        name: data.name,
        email: data.email,
        password: data.password,
      });
      router.push("/");
    } catch {
      // toast no hook
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-8" data-testid="register-page">
      <div className="flex justify-center mb-6">
        <Link
          href="/"
          className="!text-[#0f1111] hover:!text-[#0f1111] flex items-center gap-2"
        >
          <ShoppingBag className="h-7 w-7 text-[#ffa41c]" />
          <span className="text-2xl font-bold">QaShop</span>
        </Link>
      </div>
      <div className="bg-white border border-[#dddddd] rounded-md p-6">
        <h1 className="text-2xl font-medium mb-4">Criar conta</h1>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-3"
          data-testid="register-form"
        >
          <div className="space-y-1.5">
            <Label htmlFor="name">Nome</Label>
            <Input
              id="name"
              autoComplete="name"
              {...register("name")}
              data-testid="register-name"
            />
            {errors.name && (
              <p className="text-xs text-[#b12704]">{errors.name.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              {...register("email")}
              data-testid="register-email"
            />
            {errors.email && (
              <p className="text-xs text-[#b12704]">{errors.email.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Senha</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              maxLength={64}
              {...register("password")}
              data-testid="register-password"
            />
            <p className="text-xs text-[#565959]">
              Mínimo 8 caracteres, 1 maiúscula e 1 número.
            </p>
            {errors.password && (
              <p className="text-xs text-[#b12704]">
                {errors.password.message}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirm">Confirmar senha</Label>
            <Input
              id="confirm"
              type="password"
              autoComplete="new-password"
              maxLength={64}
              {...register("confirm")}
              data-testid="register-confirm"
            />
            {errors.confirm && (
              <p className="text-xs text-[#b12704]">
                {errors.confirm.message}
              </p>
            )}
          </div>
          <Button
            type="submit"
            variant="amazonYellow"
            className="w-full"
            disabled={reg.isPending}
            data-testid="register-submit"
          >
            {reg.isPending ? "Criando..." : "Criar minha conta"}
          </Button>
        </form>
      </div>
      <p className="mt-4 text-center text-xs text-[#565959]">
        Já tem uma conta?{" "}
        <Link href="/login" className="hover:underline">
          Faça login
        </Link>
      </p>
    </div>
  );
}
