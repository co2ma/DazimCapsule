import type { Metadata } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import Link from "next/link";
import Image from "next/image";
import "./globals.css";
import "./capsule.css";
import { DefaultBackground } from "@/components/ui/default-background";

export const metadata: Metadata = {
    title: "다짐 캡슐",
    description:
        "마음속으로만 했던 다짐, 전하지 못했던 진심, 이루고자 하는 목표. 이곳 다짐 캡슐에서 편하게 이야기 해보아요.",
    generator: "v0.app",
    icons: { apple: "/apple-icon.png" },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="ko">
            <body className="antialiased">
                <DefaultBackground />
                <Link href="/" className="home-logo" aria-label="다짐 캡슐 홈">
                    <Image src="/images/capsule-logo.png" alt="" width={64} height={64} />
                </Link>
                {children}
            </body>
        </html>
    );
}
