export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-[1360px] flex-col gap-2 px-5 pt-6 pb-24 text-[13px] text-muted md:pr-28 md:pb-6 lg:pl-8">
        <p>
          Built by <span className="font-medium text-ink">Kenneth Sabangan</span> · ScaleSolving LLC ·{" "}
          <a href="mailto:hello@scalesolving.com" className="text-blue hover:underline">
            hello@scalesolving.com
          </a>
        </p>
        <p>Halden is a fictional store made for this demo. No real orders or payments are involved.</p>
      </div>
    </footer>
  );
}
