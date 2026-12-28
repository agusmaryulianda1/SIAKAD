import { Construction } from "lucide-react";

function UnderDevelopment({ title }) {
  return (
    <section className="flex min-h-[60vh] items-center justify-center">
      <div className="w-full max-w-xl rounded-2xl border border-blue-100 bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-700">
          <Construction size={28} aria-hidden="true" />
        </div>
        <h2 className="mt-5 text-2xl font-bold text-blue-950">{title}</h2>
        <p className="mt-3 text-slate-600">Halaman frontend ini masih dalam pengembangan.</p>
      </div>
    </section>
  );
}

export default UnderDevelopment;
