"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DayPicker } from "react-day-picker";
import { ko } from "react-day-picker/locale";
import { addDays, format, isSameMonth, parseISO } from "date-fns";
import FadeScaleTransition from "@/components/ui/fade-scale-transition";
import api from "@/src/api/axios";

function firstOpeningDay() {
    // 달력에는 브라우저 시간대와 관계없이 서울 기준 날짜를 표시한다.
    const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format();
    return addDays(parseISO(today), 3);
}

export default function InfoPage() {
    const router = useRouter();
    const [isVisible, setIsVisible] = useState(true);
    const [minimum, setMinimum] = useState(firstOpeningDay);
    const [selected, setSelected] = useState(minimum);
    const [month, setMonth] = useState(minimum);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");

    async function handleStart() {
        const earliest = firstOpeningDay();
        if (selected < earliest) {
            setMinimum(earliest);
            setSelected(earliest);
            setMonth(earliest);
            setError("날짜가 바뀌었어요. 개봉일을 다시 확인해 주세요.");
            return;
        }
        setPending(true);
        setError("");
        try {
            const seed = crypto.randomUUID();
            await api.post("makeForm", {
                uniqueLink: seed,
                expirationDate: format(selected, "yyyy-MM-dd"),
            });
            try {
                sessionStorage.setItem(`dazim.created.${seed}`, "1");
            } catch { /* 저장소가 차단돼도 편지 작성 화면으로 이동한다. */ }
            setIsVisible(false);
            setTimeout(() => router.push(`/form/${seed}`), 500);
        } catch {
            setPending(false);
            setError("캡슐을 만들지 못했어요. 잠시 후 다시 시도해 주세요.");
        }
    }

    return (
        <main className="stage">
            <FadeScaleTransition show={isVisible} className="glass dates">
                <h1>언제 열어볼까요?</h1>
                <p>오늘 기준 3일 뒤부터 선택할 수 있어요.</p>
                <DayPicker
                    mode="single" required locale={ko} navLayout="around"
                    month={month} onMonthChange={setMonth} startMonth={minimum}
                    disabled={{ before: minimum }} selected={selected}
                    onSelect={(day) => { setSelected(day); setError(""); }}
                    formatters={{ formatWeekdayName: day => format(day, "EEEEE", { locale: ko }) }}
                />
                {error && <p role="alert">{error}</p>}
                <button className="action" onClick={handleStart} disabled={pending || !isSameMonth(month, selected)}>
                    {pending ? "만드는 중…" : "다짐 캡슐 만들기"} <ArrowRight aria-hidden />
                </button>
            </FadeScaleTransition>
        </main>
    );
}
