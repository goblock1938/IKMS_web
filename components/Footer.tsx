export default function Footer() {
  return (
    <footer className="mx-auto flex min-h-[130px] w-full max-w-[1344px] items-center justify-between gap-6 px-8 text-[13px] text-muted max-[720px]:min-h-[120px] max-[720px]:w-[calc(100%-36px)] max-[720px]:flex-col max-[720px]:items-start max-[720px]:justify-center max-[720px]:gap-3 max-[720px]:px-0">
      <div>
        <strong className="text-lg tracking-[-0.04em] text-text">IKMS</strong>
        <p className="mt-1">
          Sistem peringatan dini mutu BBM · Surabaya–Sidoarjo
        </p>
      </div>
      <span>Prototipe penelitian · data simulasi</span>
    </footer>
  );
}
