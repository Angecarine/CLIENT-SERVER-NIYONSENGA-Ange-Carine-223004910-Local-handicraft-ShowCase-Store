
"use client";

import { useState, type FormEvent, type CSSProperties } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setMessage("Password must contain at least 6 characters.");
      return;
    }

    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          role: "customer",
        },
      },
    });

    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    if (data.session) {
      window.location.href = "/";
    } else {
      setMessage(
        "Registration successful! Please check your email to confirm your account before signing in."
      );
    }
  }

  const inputStyle: CSSProperties = {
    display: "block",
    width: "100%",
    padding: "13px",
    border: "2px solid #70452d",
    borderRadius: "8px",
    fontSize: "16px",
    color: "#222222",
    backgroundColor: "#ffffff",
    boxSizing: "border-box",
  };

  const labelStyle: CSSProperties = {
    display: "block",
    marginBottom: "8px",
    color: "#333333",
    fontWeight: 700,
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        backgroundColor: "#f5f1e9",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "450px",
          padding: "32px",
          backgroundColor: "#ffffff",
          borderRadius: "12px",
          boxShadow: "0 4px 15px rgba(0,0,0,0.15)",
        }}
      >
        <h1
          style={{
            textAlign: "center",
            color: "#5b351c",
            fontSize: "30px",
            fontWeight: 900,
            marginBottom: "10px",
          }}
        >
          Customer Registration
        </h1>

        <p
          style={{
            textAlign: "center",
            color: "#333333",
            marginBottom: "25px",
          }}
        >
          Create an account to enjoy handmade Rwandan products.
        </p>

        <form onSubmit={handleRegister}>
          <div style={{ marginBottom: "18px" }}>
            <label htmlFor="fullName" style={labelStyle}>
              Full Name
            </label>
            <input
              id="fullName"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your full name"
              autoComplete="name"
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: "18px" }}>
            <label htmlFor="email" style={labelStyle}>
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              autoComplete="email"
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: "18px" }}>
            <label htmlFor="password" style={labelStyle}>
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
              autoComplete="new-password"
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: "24px" }}>
            <label htmlFor="confirmPassword" style={labelStyle}>
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your password"
              autoComplete="new-password"
              style={inputStyle}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "15px",
              backgroundColor: loading ? "#cccccc" : "#70452d",
              color: "#ffffff",
              border: "none",
              borderRadius: "8px",
              fontSize: "18px",
              fontWeight: 800,
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "PLEASE WAIT..." : "CREATE ACCOUNT"}
          </button>
        </form>

        {message && (
          <p
            role="status"
            style={{
              marginTop: "20px",
              padding: "12px",
              backgroundColor: "#f5eee8",
              color: "#5b351c",
              borderRadius: "8px",
              textAlign: "center",
              fontWeight: 600,
            }}
          >
            {message}
          </p>
        )}

        <p style={{ textAlign: "center", marginTop: "24px", color: "#333333" }}>
          Already have an account?{" "}
          <Link
            href="/login"
            style={{ color: "#70452d", fontWeight: 800 }}
          >
            Sign In
          </Link>
        </p>

        <p style={{ textAlign: "center", marginTop: "18px" }}>
          <Link href="/" style={{ color: "#70452d", fontWeight: 700 }}>
            Back to Home
          </Link>
        </p>
      </div>
    </main>
  );
}
