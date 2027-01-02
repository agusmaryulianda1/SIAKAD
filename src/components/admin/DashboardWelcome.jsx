import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";

function getGreeting(hour, minute) {
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 18 || (hour === 18 && minute < 30)) return "Selamat sore";
  return "Selamat malam";
}

function getWelcomeState() {
  const now = new Date();
  return {
    greeting: getGreeting(now.getHours(), now.getMinutes()),
    date: now.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
  };
}

function DashboardWelcome({
  name,
  role = "Administrator",
  message = "Selamat datang kembali di Sistem Informasi Akademik Teknik Audio Video.",
  description,
  illustration = "/images/admin.png",
}) {
  const [welcome, setWelcome] = useState(getWelcomeState);
  const [illustrationSrc, setIllustrationSrc] = useState(() => illustration || "/images/admin.png");

  useEffect(() => {
    const interval = window.setInterval(() => setWelcome(getWelcomeState()), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <section className="relative isolate min-h-37.5 overflow-hidden rounded-2xl bg-linear-to-br from-[#172554] via-[#1E3A8A] to-[#3B82F6] px-4 py-5 text-white shadow-sm sm:min-h-42.5 sm:px-6 sm:py-6 md:min-h-47.5 md:px-8">
      <div aria-hidden="true" className="absolute -right-10 -top-16 -z-10 size-40 rounded-full bg-blue-300/15" />
      <div aria-hidden="true" className="absolute bottom-16 left-1/2 -z-10 size-32 rounded-full bg-sky-200/10" />
      <div className="relative z-10 min-w-0 max-w-[75%] pr-2 sm:max-w-[68%] md:max-w-[62%]">
        <h3 className="text-xl font-bold leading-tight tracking-tight sm:text-2xl md:text-3xl">
          {welcome.greeting}, {name || role}!
        </h3>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-blue-50 sm:text-base">
          {message}
        </p>
        {description && <p className="mt-1 max-w-xl text-sm leading-relaxed text-blue-100">{description}</p>}
        <p className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-blue-100 sm:text-sm">
          <CalendarDays size={16} aria-hidden="true" />
          <span>{welcome.date}</span>
        </p>
      </div>
      <img
        src={illustrationSrc}
        onError={() => setIllustrationSrc("/images/admin.png")}
        alt=""
        aria-hidden="true"
        className="absolute bottom-0 right-0 z-0 h-32 w-32 object-contain object-bottom sm:h-40 sm:w-40 md:h-48 md:w-52"
      />
    </section>
  );
}

export default DashboardWelcome;
