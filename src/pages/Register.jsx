import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import Input from "../shared/Input";
import Layout from "../shared/Layout";
import UserContext from "../context/UserProvider";

function Register() {
  const { HandleRegister, HandleResendVerification } = useContext(UserContext);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [email, setemail] = useState("");
  const [image, setImage] = useState("");
  const [username, setUsername] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [isResending, setIsResending] = useState(false);

  const Submit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const formData = new FormData();

    formData.append("name", name);
    formData.append("email", email);
    formData.append("phone", phone);
    formData.append("username", username);
    formData.append("password", password);

    if (image) {
      formData.append("image", image);
    }

    setIsSubmitting(true);
    try {
      const success = await HandleRegister(formData);
      if (success) setRegisteredEmail(email.trim());
    } finally {
      setIsSubmitting(false);
    }
  };

  const Resend = async () => {
    setIsResending(true);
    try {
      await HandleResendVerification(registeredEmail);
    } finally {
      setIsResending(false);
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-black px-4 py-10 text-white">
        <h1 className="mb-6 text-center text-2xl font-bold tracking-wide">
          Register
        </h1>

        <div className="flex flex-col items-center">
          {registeredEmail ? (
            <div className="w-full max-w-md rounded-md border-2 border-white p-6 text-center">
              <h2 className="text-xl font-semibold">Check your email</h2>
              <p className="mt-2 text-sm text-gray-300">
                We sent a verification link to{" "}
                <span className="font-semibold text-white">
                  {registeredEmail}
                </span>
                . Open it to activate your account before logging in.
              </p>
              <p className="mt-2 text-xs text-gray-400">
                Nothing yet? Check your spam folder, then resend.
              </p>

              <div className="mt-5 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={Resend}
                  disabled={isResending}
                  className="rounded-md bg-white p-2 font-semibold text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isResending
                    ? "Sending..."
                    : "Resend verification email"}
                </button>
                <Link
                  to="/login"
                  className="text-sm font-semibold text-white underline underline-offset-4"
                >
                  Go to login
                </Link>
              </div>
            </div>
          ) : (
            <form
              onSubmit={Submit}
              className="flex w-full max-w-md flex-col gap-4 rounded-md border-2 border-white p-4"
            >
              <Input
                type={"text"}
                placeholder={"Name"}
                value={name}
                setter={setName}
              />
              <Input
                type={"text"}
                placeholder={"Phone"}
                value={phone}
                setter={setPhone}
              />
              <Input
                type={"text"}
                placeholder={"Address"}
                value={username}
                setter={setUsername}
              />
              <Input
                type={"email"}
                placeholder={"Email"}
                value={email}
                setter={setemail}
              />
              <Input
                type={"password"}
                placeholder={"Password"}
                value={password}
                setter={setPassword}
              />
              <Input
                type={"file"}
                accept={"image/*"}
                value={image}
                setter={setImage}
              />
              <div className="mt-3 flex items-center justify-center">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center justify-center rounded-md bg-white p-2 text-black disabled:opacity-60"
                >
                  {isSubmitting ? "Submitting..." : "Submit"}
                </button>
              </div>
              <p className="text-center text-sm text-gray-300">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-semibold text-white underline"
                >
                  Login
                </Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default Register;
