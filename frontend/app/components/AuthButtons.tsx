
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function AuthButtons() {
  const [email, setEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) setError(error.message);
      setEmail(data.session?.user?.email ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user?.email ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleSignOut() {
    setError("");

    const { error } = await supabase.auth.signOut();

    if (error) {
      setError(error.message);
      return;
    }

    setEmail(null);
    router.push("/");
    router.refresh();
  }

  if (loading) {
    return <span className="text-sm text-gray-500">Loading...</span>;
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {email ? (
        <button
          type="button"
          onClick={handleSignOut}
          className="rounded-lg bg-[#70452d] px-5 py-2.5 font-semibold text-white transition hover:bg-[#493024]"
        >
          Sign Out
        </button>
      ) : (
        <>
          <Link
            href="/login"
            className="rounded-lg border border-[#70452d] px-5 py-2.5 font-semibold text-[#70452d] transition hover:bg-[#f5eee8]"
          >
            Sign In
          </Link>

          <Link
            href="/register"
            className="rounded-lg bg-[#70452d] px-5 py-2.5 font-semibold text-white transition hover:bg-[#493024]"
          >
            Sign Up
          </Link>
        </>
      )}

      {error && (
        <p className="w-full text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}
