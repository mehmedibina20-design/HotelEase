
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Lock, ArrowRight, Hotel } from "lucide-react";
import { registerUser } from "../services/authService";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (formData.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    try {
      setLoading(true);

      await registerUser(formData);

      setSuccess("Account created successfully! Redirecting to login...");

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f8f6f1] lg:grid lg:grid-cols-2">

      {/* LEFT IMAGE */}
      <section className="relative hidden min-h-screen overflow-hidden lg:block">
        <img
          src="https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1400&q=90"
          alt="Luxury hotel interior"
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-[#101a25]/55" />

        <div className="absolute left-12 top-12">
          <Link to="/" className="text-3xl font-semibold text-white">
            Hotel<span className="text-amber-400">Ease.</span>
          </Link>
        </div>

        <div className="absolute bottom-16 left-12 right-12 text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-amber-400">
            Discover. Experience. Enjoy.
          </p>

          <h1 className="mt-6 max-w-xl text-5xl font-light leading-tight">
            Your journey to
            <span className="font-semibold italic"> exceptional stays</span>
            starts here.
          </h1>

          <p className="mt-6 max-w-md text-base leading-8 text-white/70">
            Create your account and discover a world of exceptional hotel
            experiences with HotelEase.
          </p>
        </div>
      </section>

      {/* REGISTER FORM */}
      <section className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">

          <div className="mb-10 lg:hidden">
            <Link to="/" className="text-3xl font-semibold text-[#172536]">
              Hotel<span className="text-amber-600">Ease.</span>
            </Link>
          </div>

          <div className="mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-700">
              Join HotelEase
            </p>

            <h2 className="mt-4 text-4xl font-semibold text-[#172536]">
              Create Account
            </h2>

            <p className="mt-3 text-sm text-slate-500">
              Create your account to start discovering exceptional stays.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* FIRST AND LAST NAME */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  First Name
                </label>

                <div className="flex items-center rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-amber-500">
                  <User size={18} className="text-slate-400" />

                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    placeholder="First name"
                    required
                    className="w-full bg-transparent px-3 py-4 text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Last Name
                </label>

                <div className="flex items-center rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-amber-500">
                  <User size={18} className="text-slate-400" />

                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    placeholder="Last name"
                    required
                    className="w-full bg-transparent px-3 py-4 text-sm outline-none"
                  />
                </div>
              </div>
            </div>

            {/* EMAIL */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Email Address
              </label>

              <div className="flex items-center rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-amber-500">
                <Mail size={18} className="text-slate-400" />

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="example@email.com"
                  required
                  className="w-full bg-transparent px-3 py-4 text-sm outline-none"
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Password
              </label>

              <div className="flex items-center rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-amber-500">
                <Lock size={18} className="text-slate-400" />

                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="At least 6 characters"
                  minLength={6}
                  required
                  className="w-full bg-transparent px-3 py-4 text-sm outline-none"
                />
              </div>
            </div>

            {/* ERROR */}
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {/* SUCCESS */}
            {success && (
              <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                {success}
              </div>
            )}

            {/* SUBMIT */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-full bg-[#172536] py-4 text-sm font-semibold text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="my-8 border-t border-slate-200" />

          <p className="text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-amber-700 transition hover:text-amber-600"
            >
              Sign In
            </Link>
          </p>

          <Link
            to="/"
            className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400 transition hover:text-[#172536]"
          >
            <Hotel size={15} />
            Return to Homepage
          </Link>

        </div>
      </section>
    </main>
  );
}

export default Register;
