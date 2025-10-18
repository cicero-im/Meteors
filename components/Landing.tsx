import { Meteors } from "@/components/ui/meteors";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { Footer } from "@/components/Footer";

export function Landing() {
  return (
    <div className="w-full flex flex-col items-center justify-center">
        <div className="absolute z-2 overflow-hidden h-[100vh] w-full">
        <Meteors number={20} />
        </div>
        <div className="sticky top-5 z-50">
            <Navbar />
        </div>
        <div className="items-center relative z-3 justify-center flex w-[100vw] mt-[10vh]">
            <Hero />
        </div>
        <div className="items-center justify-center flex w-[100vw]">
            <Footer />
        </div>
    </div>
  );
}
