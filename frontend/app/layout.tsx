import type { Metadata } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import Link from "next/link";
import Image from "next/image";
import "./globals.css";
import "./capsule.css";
import { DefaultBackground } from "@/components/ui/default-background";

const title = "다짐 캡슐";
const description =
    "오늘의 다짐과 친구들의 편지를 캡슐에 담아 보세요. 정해 둔 날, 함께 모은 편지가 이메일로 도착해요.";

export const metadata: Metadata = {
    metadataBase: new URL("https://www.dazim-capsule.site"),
    title,
    description,
    openGraph: {
        type: "website",
        locale: "ko_KR",
        siteName: title,
        title,
        description,
        images: [{
            url: "/images/evening-scene.jpg",
            width: 1024,
            height: 1024,
            type: "image/jpeg",
            alt: "다짐 캡슐의 저녁 풍경",
        }],
    },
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
