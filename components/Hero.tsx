'use client'
import { TerminalHero } from "./Terminal";
import { SpinningText } from "@/components/ui/spinning-text";
import { LineShadowText } from "@/components/ui/line-shadow-text";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";

import { Playfair_Display } from "next/font/google";

const playfair = Playfair_Display({
    subsets: ["latin"],
    weight: "900",
    variable: "--font-playfair",
});

export function Hero() {
    return (
        <div className="flex flex-col items-center justify-center">
            <h1 className={`text-8xl font-bold ${playfair.className}`}>
                <LineShadowText shadowColor="#FFBF00">Meteors</LineShadowText>
            </h1>
            <div className={`text-center font-mono py-8`}>
            <p className="leading-relaxed">
                Designed for{" "}
                <span className="text-primary">
                focus.
                </span>{" "}
                Built for{" "}
                <span className="text-primary">
                clarity.
                </span>
            </p>
            </div>
            <InteractiveHoverButton className="border-2 border-secondary h-12 text-sm font-mono rounded-full" onClick={() => window.location.href = "/login"}>Get Started</InteractiveHoverButton>
            <div className="py-8 md:w-full w-[80%]">
            <TerminalHero />
            <div className="relative left-1/2 hidden md:block font-mono">
            <SpinningText>write • draw • ideate •</SpinningText>
            </div>
            </div>
        </div>
    )
}