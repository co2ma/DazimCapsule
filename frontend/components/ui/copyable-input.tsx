"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Link2 } from "lucide-react";

export default function CopyableInput({ value }: { value: string }) {
    const input = useRef<HTMLInputElement>(null);
    const [status, setStatus] = useState("");
    useEffect(() => {
        if (!status) return;
        const timer = setTimeout(() => setStatus(""), 2500);
        return () => clearTimeout(timer);
    }, [status]);

    async function handleCopy() {
        try {
            await navigator.clipboard.writeText(value);
            setStatus("복사 완료");
        } catch {
            input.current?.select();
            setStatus("직접 복사해 주세요");
        }
    }

    return (
        <div className="share">
            <Link2 aria-hidden />
            <input ref={input} aria-label="공유용 링크" value={value} readOnly onClick={handleCopy} />
            <button type="button" onClick={handleCopy} aria-live="polite">
                {status === "복사 완료" && <Check size={15} />}
                {status || "링크 복사"}
            </button>
        </div>
    );
}
