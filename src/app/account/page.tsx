"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthReady } from "@/hooks/use-auth-ready";
import { useLogout } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Package, User as UserIcon, LogOut } from "lucide-react";

export default function AccountPage() {
  const router = useRouter();
  const { authReady, user } = useAuthReady();
  const logout = useLogout();

  useEffect(() => {
    if (authReady && !user) {
      router.replace("/login?redirect=/account");
    }
  }, [authReady, user, router]);

  if (!authReady || !user) {
    return (
      <div className="mx-auto max-w-3xl px-3 py-6">
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  return (
    <div
      className="mx-auto max-w-5xl px-3 py-6"
      data-testid="account-page"
    >
      <h1 className="text-2xl font-bold mb-4 text-[#0f1111]">Sua conta</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <UserIcon className="h-4 w-4" /> Suas informações
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm break-words">
              <strong>Nome:</strong> {user.name}
            </p>
            <p className="text-sm break-all">
              <strong>E-mail:</strong> {user.email}
            </p>
            <p className="text-sm break-words">
              <strong>Papel:</strong> {user.role}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Package className="h-4 w-4" /> Seus pedidos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-[#565959] mb-3">
              Acompanhe seus pedidos e veja detalhes de status.
            </p>
            <Button asChild variant="outline" size="sm">
              <Link href="/account/orders">Ver pedidos</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <LogOut className="h-4 w-4" /> Sair
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-[#565959] mb-3">
              Encerre a sessão neste dispositivo.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => logout()}
              data-testid="account-logout"
            >
              Sair da conta
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
