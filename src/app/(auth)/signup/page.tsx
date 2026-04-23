import Link from "next/link";
import AuthForm from "@/components/auth/AuthForm";
import { signUp } from "@/app/(auth)/actions";

export default function SignupPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold text-zinc-900">Crear cuenta</h2>
        <p className="mt-1 text-sm text-zinc-600">
          Empieza a registrar la salud financiera de tu negocio.
        </p>
      </div>
      <AuthForm mode="signup" action={signUp} />
      <p className="text-center text-sm text-zinc-600">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="font-medium text-zinc-900 underline underline-offset-4">
          Inicia sesión
        </Link>
      </p>
    </div>
  );
}
