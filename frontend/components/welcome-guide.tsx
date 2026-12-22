import { useEffect, useRef } from "react";
import { CalendarDays, CircleHelp, Link2, MailOpen, PenLine, X } from "lucide-react";
import styles from "./welcome-guide.module.css";

const steps = [
    {
        icon: CalendarDays,
        title: "편지를 받을 날을 정해요",
        detail: "달력에서 오늘 기준 3일 뒤부터 원하는 날짜를 고르고 ‘다짐 캡슐 만들기’를 눌러요.",
    },
    {
        icon: Link2,
        title: "함께 쓰고 싶다면 친구를 초대해요",
        detail: "편지 작성 화면에서 ‘공유용 링크 복사’를 눌러 친구에게 보내세요. 혼자 쓸 때는 이 단계를 건너뛰세요.",
    },
    {
        icon: PenLine,
        title: "각자 편지를 써서 캡슐에 담아요",
        detail: "이름이나 닉네임, 편지를 받을 이메일 주소를 적어요. 미래에 전하고 싶은 말을 쓰고 ‘캡슐에 편지 담기’를 눌러요.",
    },
    {
        icon: MailOpen,
        title: "개봉일에 이메일을 확인해요",
        detail: "편지를 쓴 사람 모두가 캡슐에 담긴 편지 전체를 이메일로 받아요. 내가 쓴 이름과 내용도 함께 공유돼요.",
    },
];

const invitationSteps = [
    {
        icon: PenLine,
        title: "미래의 우리에게 편지를 써요",
        detail: "이름이나 닉네임과 편지를 받을 이메일 주소를 적고, 오늘의 다짐이나 친구에게 전할 말을 남겨 보세요.",
    },
    {
        icon: MailOpen,
        title: "‘캡슐에 편지 담기’를 누르면 참여 완료!",
        detail: "개봉일이 되면 편지를 쓴 사람 모두가 서로의 편지를 이메일로 받아요.",
    },
];

export default function WelcomeGuide({ capsuleId }: { capsuleId?: string }) {
    const seenKey = capsuleId ? "dazim.invitation.seen" : "dazim.welcome.seen";
    const dialog = useRef<HTMLDialogElement>(null);

    function openGuide() {
        dialog.current?.showModal();
        dialog.current?.querySelector("h2")?.focus();
    }

    useEffect(() => {
        try {
            if (capsuleId && sessionStorage.getItem(`dazim.created.${capsuleId}`)) return;
            if (localStorage.getItem(seenKey)) return;
        } catch { /* 저장소가 차단된 경우에도 안내를 제공한다. */ }
        openGuide();
    }, [capsuleId, seenKey]);

    function remember() {
        try {
            localStorage.setItem(seenKey, "1");
        } catch { /* 저장할 수 없어도 닫기는 가능하다. */ }
    }

    return (
        <>
            <button className={capsuleId ? `${styles.help} ${styles.participation}` : styles.help}
                onClick={openGuide} aria-haspopup="dialog">
                <CircleHelp size={17} aria-hidden /> 이용 방법
            </button>
            <dialog ref={dialog} className={styles.guide} aria-labelledby="guide-title"
                aria-describedby="guide-summary" onClose={remember} >
                <button className={styles.close} aria-label="안내 닫기" onClick={() => dialog.current?.close()}>
                    <X size={22} aria-hidden />
                </button>
                <svg className={styles.sky} viewBox="0 0 300 100" fill="none" aria-hidden>
                    <path d="M12 82 Q55 22 128 51 T288 22" stroke="#ffdeab" strokeDasharray="2 5" opacity=".65"/>
                    <g fill="#ffdd9f">
                        <path id="glint" d="M66 12q1 11 10 12-9 1-10 12-1-11-10-12 9-1 10-12"/>
                        <use href="#glint" transform="translate(160 54) scale(.8)"/>
                        <use href="#glint" transform="translate(215 7) scale(.46)"/>
                        <circle cx="88" cy="77" r="2"/><circle cx="29" cy="39" r="1.5"/>
                        <circle cx="266" cy="60" r="1.5"/><circle cx="108" cy="19" r="1.4"/>
                    </g>
                    <g transform="rotate(-12 150 53)">
                        <rect x="109" y="26" width="82" height="55" rx="6" fill="#edc699"/>
                        <path d="M110 78 150 47 190 78Q188 81 185 81H115Q111 81 110 78" fill="#ffe5be"/>
                        <path d="M109 31Q109 26 115 26H185Q191 26 191 31L154 59Q150 62 146 59Z" fill="#fff4dc"/>
                        <circle cx="150" cy="56" r="10" fill="#d89047" stroke="#ffc678" strokeWidth="2"/>
                        <use href="#glint" transform="translate(117 44) scale(.5)" fill="#fff9dd"/>
                    </g>
                </svg>
                <h2 tabIndex={-1} id="guide-title">
                    {capsuleId ? "다짐 캡슐에 초대됐어요" : "오늘의 마음을 미래로"}
                </h2>
                <p id="guide-summary">
                    {capsuleId
                        ? "함께 쓴 편지를 정해진 날에 열어 보는 타임캡슐이에요. 개봉일은 이미 정해져 있으니 편지만 담으면 돼요."
                        : "다짐 캡슐은 오늘 쓴 편지를 원하는 날에 이메일로 받아 보는 온라인 타임캡슐이에요. 미래의 나에게 다짐을 남기거나 친구들과 서로에게 응원을 보내 보세요."}
                </p>
                <ol>
                    {(capsuleId ? invitationSteps : steps).map(({ icon: Icon, title, detail }) => (
                        <li key={title}>
                            <span><Icon size={21} strokeWidth={1.6} aria-hidden /></span>
                            <div><strong>{title}</strong><p>{detail}</p></div>
                        </li>
                    ))}
                </ol>
                {capsuleId && (
                    <aside className={styles.note}>
                        <strong>함께 읽는 편지예요</strong>
                        <p>적어 둔 이름과 편지 내용은 참여자 모두에게 공개돼요. 나만 간직할 이야기는 빼고 써 주세요.</p>
                    </aside>
                )}
            </dialog>
        </>
    );
}
