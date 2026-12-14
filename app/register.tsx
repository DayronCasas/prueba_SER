import { Redirect, router } from "expo-router";
import type { Href } from "expo-router";

import { useAuth } from "@/src/hooks/use-auth";
import { RegisterScreen } from "@/src/screens/auth/register-screen";

const HOME_ROUTE = "/home" as Href;

export default function RegisterRoute() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Redirect href={HOME_ROUTE} />;
  }

  return <RegisterScreen onBackToLogin={() => router.replace("/")} />;
}
