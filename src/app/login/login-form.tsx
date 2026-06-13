"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLogin } from "@/hooks/use-auth";
import { QuickLogin } from "@/components/auth/quick-login";

const schema = z.object({
  email: z.string().email("Informe um e-mail válido"),
  password: z.string().min(1, "Informe sua senha"),
});

type LoginInput = z.infer<typeof schema>;

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const login = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: LoginInput) => {
    try {
      await login.mutateAsync(data);
      const redirect = params.get("redirect") || "/";
      router.push(redirect);
    } catch {
      // toast tratado no hook
    }
  };

  return (
    <div data-testid="login-page">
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
        <h1 className="text-2xl font-medium mb-4">Fazer login</h1>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-3"
          data-testid="login-form"
        >
          <div className="space-y-1.5">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              {...register("email")}
              data-testid="login-email"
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
              autoComplete="current-password"
              {...register("password")}
              data-testid="login-password"
            />
            {errors.password && (
              <p className="text-xs text-[#b12704]">
                {errors.password.message}
              </p>
            )}
          </div>
          <Button
            type="submit"
            variant="amazonYellow"
            className="w-full rounded-md"
            disabled={login.isPending}
            data-testid="login-submit"
          >
            {login.isPending ? "Entrando..." : "Entrar"}
          </Button>
        </form>
        <QuickLogin />
      </div>
      <div className="mt-6 text-center">
        <p className="text-xs text-[#565959] mb-2">Novo na QaShop?</p>
        <Button
          asChild
          variant="outline"
          className="w-full"
          data-testid="goto-register"
        >
          <Link href="/register">Crie sua conta QaShop</Link>
        </Button>
      </div>
    </div>
  );
}
