"use client";

import { useEffect, useState } from "react";
import { Check, Link2 } from "lucide-react";

export default function ShareLinkButton({ url }: { url: string }) {
    const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

    useEffect(() => {
        if (status === "idle") return;
        const timer = setTimeout(() => setStatus("idle"), status === "failed" ? 5000 : 2500);
        return () => clearTimeout(timer);
    }, [status]);

    async function handleCopy() {
        try {
            await navigator.clipboard.writeText(url);
            setStatus("copied");
        } catch {
            setStatus("failed");
        }
    }

    return (
        <div className="share">
            <button type="button" onClick={handleCopy} aria-live="polite">
                {status === "copied" ? <Check aria-hidden size={19} /> : <Link2 aria-hidden size={19} />}
                {status === "copied" ? "복사 완료" : "공유용 링크 복사"}
            </button>
            {status === "failed" && (
                <p role="alert">복사가 차단됐어요. 브라우저 주소창에서 복사해 주세요.</p>
            )}
        </div>
    );
}
