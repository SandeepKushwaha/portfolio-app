import { useEffect } from "react";
import { useNavigate } from "react-router";
import { SignInForm } from "../components/SignInForm.tsx";
import { useSession } from "../auth/session.ts";

export function meta() {
  return [
    { title: "Owner Sign In | Portfolio Management" },
    {
      name: "description",
      content: "Administrative authentication for portfolio content owner.",
    },
    { name: "robots", content: "noindex, nofollow" },
  ];
}

export default function LoginPage() {
  const { session } = useSession();
  const navigate = useNavigate();

  useEffect(() => {
    // If the browser already has an authenticated server session, redirect directly to /admin
    if (session.status === "authenticated") {
      navigate("/admin", { replace: true });
    }
  }, [session.status, navigate]);

  return (
    <div className="login-page-container">
      <main className="login-main">
        <SignInForm onSuccess={() => navigate("/admin", { replace: true })} />
      </main>
    </div>
  );
}
