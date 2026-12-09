import { useState } from "react";
import FormField from "../../../components/ui/FormField";
//εισαγωγη του custom hook για πρόσβαση στον provider
import { useAuth } from "../hook/useAuth";
//import { register } from "../../../services/authService";

export default function SignUpForm({ onSwitch }) {
  //δεδομένα για την register & error από τον provider
  const { register, error } = useAuth();
  //δεδομένα για την διαχείριση του register
  const [first_name, setFirstName] = useState("");
  const [last_name, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [company_name, setCompanyName] = useState("");
  const [location, setLocation] = useState("");
  const passwordMatch = password === confirmPass;
  const showPasswordError = !passwordMatch && confirmPass.length > 0;

  const handleSubmit = async (e) => {
    e.preventDefault();

    //έλεγχος εάν το password ταιριάζουν
    if (!passwordMatch) {
      alert("Οι κωδικοί δεν ταιριάζουν");
      return;
    }
    // TODO: διασύνδεση με το API (δική σου υλοποίηση)
    const msg = await register({
      email,
      password,
      first_name,
      last_name,
      company_name,
      location,
    });
    if (msg) console.log("Succesfull registration");
  };

  return (
    <form className="auth__form" onSubmit={handleSubmit}>
      <header className="auth__header">
        <h1>Create account</h1>
        <p>Start analysing your data in minutes.</p>
      </header>

      <FormField
        id="signup-firstname"
        label="First name"
        name="first_name"
        placeholder="Your name"
        autoComplete="name"
        value={first_name}
        onChange={(e) => setFirstName(e.target.value)}
        required
      />

      <FormField
        id="signup-lastname"
        label="Last name"
        name="last_name"
        placeholder="Your name"
        autoComplete="name"
        value={last_name}
        onChange={(e) => setLastName(e.target.value)}
        required
      />

      <FormField
        id="signup-email"
        label="Email"
        type="email"
        name="email"
        placeholder="you@example.com"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      <div className="field-group">
        <FormField
          id="signup-password"
          label="Password"
          type="password"
          name="password"
          placeholder="••••••••"
          autoComplete="new-password"
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <FormField
          id="signup-confirm"
          label="Confirm password"
          type="password"
          name="confirmPassword"
          placeholder="••••••••"
          autoComplete="new-password"
          minLength={8}
          value={confirmPass}
          onChange={(e) => setConfirmPass(e.target.value)}
          required
        />
      </div>

      <FormField
        id="signup-company"
        label="Company name"
        name="company_name"
        placeholder="Your company name"
        autoComplete="company"
        value={company_name}
        onChange={(e) => setCompanyName(e.target.value)}
        required
      />

      <FormField
        id="signup-location"
        label="Location"
        name="location"
        placeholder="Your location"
        autoComplete="location"
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        required
      />

      <label className="check">
        <input type="checkbox" name="acceptTerms" required />
        <span>
          I agree to the{" "}
          <a href="#" className="link">
            Terms
          </a>{" "}
          and{" "}
          <a href="#" className="link">
            Privacy Policy
          </a>
        </span>
      </label>

      {/* Εμφάνιση μυνήματος για λάθος κωδικούς */}
      {showPasswordError && <p>Οι κωδικοί δεν ταιριάζουν!</p>}
      <button
        type="submit"
        className="btn"
        disabled={!password || !confirmPass || !passwordMatch}
      >
        Create account
      </button>

      <p className="auth__switch">
        Already have an account?{" "}
        <button type="button" className="link" onClick={onSwitch}>
          Sign in
        </button>
      </p>
    </form>
  );
}
