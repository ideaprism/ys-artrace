"use client";

import { LockKeyhole, Paintbrush } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";

export function InviteGate() {
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");

    const response = await fetch("/api/invite", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });

    if (response.ok) {
      window.location.reload();
      return;
    }

    const body = (await response.json().catch(() => null)) as { message?: string } | null;
    setMessage(body?.message ?? "초대 코드를 확인해 주세요.");
    setPending(false);
  }

  return (
    <main className="grid min-h-screen place-items-center px-5 py-10">
      <section className="paper-panel theme-wash w-full max-w-md rounded-lg p-7">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold tracking-[0.18em] text-[#5a6362]">Y&apos;s ARTRACE</p>
            <h1 className="korean-title mt-3 font-serif text-4xl font-semibold text-[#202827]">성장 포트폴리오</h1>
          </div>
          <div className="grid h-13 w-13 place-items-center rounded-md bg-[#263333] text-white">
            <Paintbrush aria-hidden="true" className="h-6 w-6" />
          </div>
        </div>

        <form className="grid gap-4" onSubmit={submit}>
          <div className="grid gap-2">
            <label htmlFor="invite-code" className="text-sm font-medium text-[#263333]">
              초대 코드
            </label>
            <Input
              id="invite-code"
              autoComplete="one-time-code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="코드 입력"
            />
          </div>
          {message ? <p className="text-sm text-[#9f3f31]">{message}</p> : null}
          <Button type="submit" disabled={pending || !code.trim()}>
            <LockKeyhole aria-hidden="true" className="h-4 w-4" />
            열람하기
          </Button>
        </form>
      </section>
    </main>
  );
}
