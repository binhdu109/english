"use client";

import Link from "next/link";
import { ArrowLeft, AudioLines, Mail } from "lucide-react";
import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/browser";

export function SignInForm() {
  const [email, setEmail] = useState("");
  const [feedback, setFeedback] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback("");
    setHasError(false);
    setIsSending(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/`,
        },
      });
      if (error) throw error;
      setFeedback("Đã gửi liên kết đăng nhập. Hãy kiểm tra hộp thư của bạn.");
    } catch (error) {
      setHasError(true);
      setFeedback(
        error instanceof Error
          ? error.message
          : "Chưa gửi được email đăng nhập. Hãy thử lại.",
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <main className="login-wrap">
      <section className="login-card">
        <Link aria-label="Về trang học" className="brand" href="/">
          <span className="brand-mark"><AudioLines size={20} /></span>
          <span>LingoPath</span>
        </Link>
        <h1>Đăng nhập để lưu tiến độ</h1>
        <p>
          Nhận liên kết đăng nhập qua email để đồng bộ lộ trình học và bắt đầu
          luyện cùng AI Speaking Coach.
        </p>
        <form onSubmit={handleSubmit}>
          <label htmlFor="email" className="eyebrow">Email của bạn</label>
          <input
            autoComplete="email"
            className="login-input"
            id="email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="ban@email.com"
            required
            type="email"
            value={email}
          />
          <button className="button-primary" disabled={isSending} type="submit" style={{ width: "100%" }}>
            <Mail size={15} /> {isSending ? "Đang gửi..." : "Gửi liên kết đăng nhập"}
          </button>
        </form>
        <div aria-live="polite" className="login-feedback" style={hasError ? { color: "#a84d4d" } : undefined}>
          {feedback}
        </div>
        <Link className="text-link" href="/">
          <ArrowLeft size={14} /> Quay lại trang học
        </Link>
      </section>
    </main>
  );
}
