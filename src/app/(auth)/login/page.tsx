import Link from "next/link";
import AuthForm from "@/components/auth/AuthForm";
import { signIn } from "@/app/(auth)/actions";

export default function LoginPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold text-zinc-900">Iniciar sesión</h2>
        <p className="mt-1 text-sm text-zinc-600">Accede a tu panel financiero.</p>
      </div>
      <AuthForm mode="login" action={signIn} />
      <p className="text-center text-sm text-zinc-600">
        ¿No tienes cuenta?{" "}
        <Link href="/signup" className="font-medium text-zinc-900 underline underline-offset-4">
          Crea una aquí
        </Link>
      </p>
    </div>
  );
}
