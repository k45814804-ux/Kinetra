import { useState } from "react";
import { Input } from "@/shared/components/ui/Input";
import { Button } from "@/shared/components/ui/Button";
import { ErrorMessage } from "@/shared/components/feedback/ErrorMessage";
import { validateLoginInput } from "@/shared/schemas/auth.schema";
import { useAuthActions } from "@/features/auth/hooks/useAuthActions";

export function LoginForm() {
  const { login, loading } = useAuthActions();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validation = validateLoginInput(email, password);
    if (validation) {
      setError(validation);
      return;
    }

    setError(null);

    try {
      await login({
        email: email.trim(),
        password
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    }
  }

  return (
    <form className="stack" onSubmit={handleSubmit}>
      <h2 style={{ margin: 0 }}>Login</h2>

      <Input
        placeholder="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <Input
        placeholder="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      {error ? <ErrorMessage message={error} /> : null}

      <Button type="submit" disabled={loading}>
        {loading ? "Signing in..." : "Login"}
      </Button>
    </form>
  );
}