import Link from "next/link";
import AuthForm from "@/components/auth/AuthForm";
import { signIn } from "@/app/(auth)/actions";

export default function LoginPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2
          className="text-2xl font-semibold text-ink"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          Iniciar sesión
        </h2>
        <p className="mt-1.5 text-sm text-text-muted">
          Accede a tu panel financiero.
        </p>
      </div>
      <AuthForm mode="login" action={signIn} />
      <p className="text-center text-sm text-text-muted">
        ¿No tienes cuenta?{" "}
        <Link
          href="/signup"
          className="font-semibold text-ink underline underline-offset-4 hover:text-ink-hover"
        >
          Crea una aquí
        </Link>
      </p>
    </div>
  );
}
