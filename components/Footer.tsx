export default function Footer() {
  return (
    <footer className="mx-auto flex min-h-[130px] w-full max-w-[1344px] items-center justify-between gap-6 px-8 text-[13px] text-muted max-[720px]:min-h-[120px] max-[720px]:w-[calc(100%-36px)] max-[720px]:flex-col max-[720px]:items-start max-[720px]:justify-center max-[720px]:gap-3 max-[720px]:px-0">
      <div>
        <strong className="text-lg tracking-[-0.04em] text-text">SIAGA BBM</strong>
        <p className="mt-1">
          Sistem Peringatan Dini Gangguan Mutu BBM · Penelitian IKMS 2026, Politeknik Elektronika Negeri Surabaya
        </p>
      </div>
      <span>Angka bertanda simulasi berasal dari full paper tim · Form tidak mengumpulkan data pribadi</span>
    </footer>
  );
}
