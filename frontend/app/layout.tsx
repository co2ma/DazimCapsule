import type { Metadata } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import Link from "next/link";
import { Mail } from "lucide-react";
import "./globals.css";
import "./capsule.css";
import { DefaultBackground } from "@/components/ui/default-background";

export const metadata: Metadata = {
    title: "다짐 캡슐",
    description:
        "마음속으로만 했던 다짐, 전하지 못했던 진심, 이루고자 하는 목표. 이곳 다짐 캡슐에서 편하게 이야기 해보아요.",
    generator: "v0.app",
    icons: {
        icon: [
            {
                url: "/icon-light-32x32.png",
                media: "(prefers-color-scheme: light)",
            },
            {
                url: "/icon-dark-32x32.png",
                media: "(prefers-color-scheme: dark)",
            },
            {
                url: "/icon.svg",
                type: "image/svg+xml",
            },
        ],
        apple: "/apple-icon.png",
    },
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
                <Link href="/" className="wordmark" aria-label="다짐 캡슐 홈">
                    <Mail aria-hidden strokeWidth={1.2} /> 다짐 캡슐
                </Link>
                {children}
            </body>
        </html>
    );
}
