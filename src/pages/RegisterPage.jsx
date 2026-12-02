import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../hooks/useAuth.js";
import { authErrorMessage } from "../authErrors.js";

function RegisterPage() {
    const { register } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const goTo = location.state?.from ?? "/";

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        // Validate name
        if (name.trim().length < 3) {
            setError("Enter your name (at least 3 characters).");
            return;
        }

        setBusy(true);

        try {
            // Register user
            await register(name.trim(), email, password);

            // Navigate after successful registration
            navigate(goTo, { replace: true });
        } catch (err) {
            setError(authErrorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    return (
        <section className="auth-page">
            <form className="card form" onSubmit={handleSubmit}>
                <h2>Create an account</h2>

                <label htmlFor="name">Name</label>
                <input
                    id="name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                />

                <label htmlFor="email">Email</label>
                <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <label htmlFor="password">Password</label>
                <div className="password-field">
                    <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <button
                        type="button"
                        className="password-toggle"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                            showPassword ? "Hide password" : "Show password"
                        }
                        aria-pressed={showPassword}
                    >
                        {showPassword ? (
                            <EyeOff size={20} />
                        ) : (
                            <Eye size={20} />
                        )}
                    </button>
                </div>

                {error && (
                    <p className="field-error" role="alert">
                        {error}
                    </p>
                )}

                <button type="submit" className="btn" disabled={busy}>
                    {busy ? "Creating…" : "Register"}
                </button>

                <p className="muted">
                    Already registered?{" "}
                    <Link to="/login" state={location.state}>
                        Log in
                    </Link>
                </p>
            </form>
        </section>
    );
}

export default RegisterPage;
