"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import FadeScaleTransition from "@/components/ui/fade-scale-transition";
import { House } from "lucide-react";

export default function SuccessPage() {
    const router = useRouter();
    const [step, setStep] = useState("animating");

    useEffect(() => {
        // 페이지 렌더링 후 2.5초 뒤에 캡슐 애니메이션을 끝내고 완료 폼을 띄움
        const timer = setTimeout(() => {
            setStep("success");
        }, 2500);

        return () => clearTimeout(timer); // 컴포넌트 언마운트 시 클린업
    }, []);

    return (
        <div className="relative z-10 flex min-h-svh items-center justify-center overflow-hidden">
            {step === "animating" && (
                <div className="animate-fly-to-future" role="status" aria-label="캡슐을 미래로 보내는 중">
                    <div className="relative w-full h-full rounded-full border-2 border-white/60 backdrop-blur-md shadow-[0_0_80px_rgba(255,255,255,0.6)] overflow-hidden flex flex-col justify-center items-center bg-gradient-to-b from-white/95 to-white/15">

                        {/* 캡슐의 중간 이음새 밴드 */}
                        <div className="absolute top-1/2 left-0 w-full h-1.5 bg-white/70 transform -translate-y-1/2 rounded-full z-10 shadow-sm border border-white/80"></div>

                        {/* 메인 반사 하이라이트 (더 크고 둥글게) */}
                        <div className="absolute top-6 left-6 w-10 h-10 bg-white/80 rounded-full blur-[10px] opacity-90"></div>

                        {/* 보조 반사 하이라이트 (반대편) */}
                        <div className="absolute bottom-1/4 right-1/4 w-4 h-4 bg-white/40 rounded-full blur-[2px]"></div>

                        {/* 캡슐 내부의 내용물 (심플한 종이 느낌) */}
                        <div className="w-1/3 h-1/4 bg-white/20 rounded-sm transform rotate-[-15deg] shadow-inner border border-white/30"></div>
                    </div>
                </div>
            )}

            {/* 2. 성공(전달 완료) 메시지 폼 */}
            {step === "success" && (
                <main className="stage w-full">
                    <FadeScaleTransition show className="intro delivered">
                        <div className="orbit" aria-hidden>
                            <div className="envelope"><span>✦</span></div>
                        </div>
                        <h1>편지를 담았어요</h1>
                        <p>캡슐이 열리는 날, 이메일로 도착해요.</p>
                        <button onClick={() => router.push("/")} className="action">
                            <House aria-hidden /> 메인으로 돌아가기
                        </button>
                    </FadeScaleTransition>
                </main>
            )}
        </div>
    );
}
