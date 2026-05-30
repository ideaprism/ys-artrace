"use client";

import { ShieldCheck } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";

export function AdminLogin() {
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");

    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });

    if (response.ok) {
      window.location.reload();
      return;
    }

    const body = (await response.json().catch(() => null)) as { message?: string } | null;
    setMessage(body?.message ?? "관리자 코드를 확인해 주세요.");
    setPending(false);
  }

  return (
    <main className="grid min-h-screen place-items-center px-5 py-10">
      <section className="paper-panel theme-wash w-full max-w-md rounded-lg p-7">
        <div className="mb-7 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5a6362]">Admin</p>
            <h1 className="korean-title mt-3 font-serif text-4xl font-semibold text-[#202827]">작품 등록실</h1>
          </div>
          <div className="grid h-14 w-14 place-items-center rounded-md bg-[#263333] text-white">
            <ShieldCheck aria-hidden="true" className="h-6 w-6" />
          </div>
        </div>

        <form className="grid gap-4" onSubmit={submit}>
          <label className="grid gap-2 text-sm font-medium text-[#263333]" htmlFor="admin-code">
            관리자 코드
            <Input
              id="admin-code"
              autoComplete="one-time-code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="코드 입력"
            />
          </label>
          {message ? <p className="text-sm text-[#9f3f31]">{message}</p> : null}
          <Button type="submit" disabled={pending || !code.trim()}>
            <ShieldCheck aria-hidden="true" className="h-4 w-4" />
            들어가기
          </Button>
        </form>
      </section>
    </main>
  );
}
