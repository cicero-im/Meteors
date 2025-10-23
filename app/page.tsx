import { Landing } from "@/components/Landing";

export const metadata = {
    title: "Meteors",
    description: "Meteors",
}

export default function Page() {
  return (
    <div className="w-full flex flex-col items-center justify-center">
      <Landing />
    </div>
  );
}
