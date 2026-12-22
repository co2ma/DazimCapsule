"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import FadeScaleTransition from "@/components/ui/fade-scale-transition";
import WelcomeGuide from "@/components/welcome-guide";


export default function DreamPage() {
    const [isVisible, setIsVisible] = useState(true); // 나가는 상태 대신 '보임' 상태로 관리

    const router = useRouter();
    const handleStart = () => {
        setIsVisible(false); // 애니메이션 시작 (사라짐)

        setTimeout(() => {
            router.push(`/makeForm`);
        }, 500);
    };

    return (
        <main className="stage">
            <WelcomeGuide onStart={handleStart} />
            <FadeScaleTransition show={isVisible} className="intro">
                <svg className="comet" viewBox="0 0 220 72" aria-hidden>
                    <path d="M3 70 Q94 4 179 5 Q245 6 181 58" fill="none" stroke="currentColor" />
                    <path d="M82 14 Q84 28 99 30 Q84 32 82 46 Q80 32 65 30 Q80 28 82 14" fill="currentColor" />
                </svg>
                <h1>밤하늘 아래,<strong>다짐 캡슐</strong></h1>
                <p>오늘의 다짐과 전하지 못한 진심을<br />미래의 우리에게 보내세요.</p>
                <button onClick={handleStart} className="action">
                    여정 시작하기 <ArrowRight aria-hidden />
                </button>
            </FadeScaleTransition>
        </main>
    );
}
