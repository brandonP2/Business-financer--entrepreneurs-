import Link from "next/link";
import AuthForm from "@/components/auth/AuthForm";
import { signUp } from "@/app/(auth)/actions";

export default function SignupPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2
          className="text-2xl font-semibold text-ink"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          Crear cuenta
        </h2>
        <p className="mt-1.5 text-sm text-text-muted">
          Empieza a registrar la salud financiera de tu negocio.
        </p>
      </div>
      <AuthForm mode="signup" action={signUp} />
      <p className="text-center text-sm text-text-muted">
        ¿Ya tienes cuenta?{" "}
        <Link
          href="/login"
          className="font-semibold text-ink underline underline-offset-4 hover:text-ink-hover"
        >
          Inicia sesión
        </Link>
      </p>
    </div>
  );
}
