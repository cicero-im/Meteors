import Link from "next/link";

export function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <div className={`w-[100vw] relative z-98 flex flex-col items-center justify-center my-12 font-mono`}>
            <span>
            Built by <Link className="underline underline-offset-4 cursor-pointer" href="https://github.com/sarbosarcar">sarbosarcar</Link> • © {currentYear} Meteors • <Link className="underline underline-offset-4 cursor-pointer" href="https://opensource.org/licenses/MIT">MIT License</Link>
            </span>
        </div>
    )
};