"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CalendarDays, MailOpen, PenTool, Send } from "lucide-react";
import { isAxiosError } from "axios";
import ShareLinkButton from "@/components/ui/share-link-button";
import WelcomeGuide from "@/components/welcome-guide";
import FadeScaleTransition from "@/components/ui/fade-scale-transition";
import api from "@/src/api/axios";

type CapsuleDates = { createdDate: string | null; expirationDate: string };

function DateLine({ createdDate, expirationDate }: CapsuleDates) {
    return (
        <div className="capsule-dates">
            {createdDate && <>
                <div>
                    <span><CalendarDays aria-hidden /> 캡슐 생성일</span>
                    <time dateTime={createdDate}>{createdDate.replaceAll("-", ". ")}</time>
                </div>
                <i aria-hidden>✦</i>
            </>}
            <div>
                <span><MailOpen aria-hidden /> 개봉일</span>
                <time dateTime={expirationDate}>{expirationDate.replaceAll("-", ". ")}</time>
            </div>
        </div>
    );
}

export default function FormPage() {
    const { id: link } = useParams<{ id: string }>();
    const router = useRouter();
    const [currUrl, setCurrUrl] = useState("");
    const [dates, setDates] = useState<CapsuleDates | null>(null);
    const [isVisible, setIsVisible] = useState(true);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        api.get<CapsuleDates>(`form/${link}`, { signal: controller.signal })
            .then(({ data }) => {
                if (controller.signal.aborted) return;
                setDates(data?.expirationDate ? data : null);
                setCurrUrl(window.location.href);
            })
            .catch((err) => {
                if (controller.signal.aborted) return;
                if (isAxiosError(err) && err.response?.status === 404) router.replace("/");
                else setError("캡슐을 불러오지 못했어요.");
            });
        return () => controller.abort();
    }, [link, router]);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const fields = new FormData(e.currentTarget);
        const name = String(fields.get("name")).trim();
        const email = String(fields.get("email")).trim();
        const body = String(fields.get("body"));
        if (!name || !email || !body.trim()) {
            setError("이름, 이메일, 편지 내용을 모두 입력해 주세요.");
            return;
        }
        setPending(true);
        setError("");
        try {
            await api.post(`form/${link}`, { name, email, body });
            setIsVisible(false);
            setTimeout(() => router.push("/success"), 500);
        } catch {
            setPending(false);
            setError("편지를 담지 못했어요. 입력한 내용을 확인하고 다시 시도해 주세요.");
        }
    }

    return (
        <main className="stage">
            {currUrl && <WelcomeGuide capsuleId={link} />}
            {!currUrl ? (
                <div role="status">
                    {error || "캡슐을 열고 있어요…"}
                    {error && <button className="action" onClick={() => location.reload()}>다시 시도</button>}
                </div>
            ) : (
                <FadeScaleTransition show={isVisible} className="glass letter">
                    <h1>미래에 보내는 편지 <span aria-hidden>✦</span></h1>
                    {dates && <DateLine {...dates} />}
                    <form onSubmit={handleSubmit}>
                        <ShareLinkButton url={currUrl} />
                        <div className="sender">
                            <label>이름 / 닉네임
                                <input name="name" required maxLength={255} autoComplete="name" placeholder="이름을 입력하세요" />
                            </label>
                            <label>이메일
                                <input name="email" type="email" required maxLength={255} autoComplete="email" placeholder="name@example.com" />
                            </label>
                        </div>
                        <label>편지 내용
                            <span className="stationery">
                                <PenTool aria-hidden size={20} />
                                <textarea name="body" required placeholder="미래의 나에게…" />
                            </span>
                        </label>
                        {error && <p role="alert">{error}</p>}
                        <button className="action" disabled={pending} type="submit">
                            <Send aria-hidden /> {pending ? "담는 중…" : "캡슐에 편지 담기"}
                        </button>
                    </form>
                </FadeScaleTransition>
            )}
        </main>
    );
}
