export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto max-w-[1360px] px-5 pt-5 pb-24 text-[13px] text-muted md:pr-28 md:pb-6 lg:pl-8">
        <div className="flex flex-wrap items-center gap-x-5">
          <p>
            Built by <span className="font-medium text-ink">Kenneth Sabangan</span>, ScaleSolving LLC
          </p>
          <a href="mailto:hello@scalesolving.com" className="flex items-center text-blue hover:underline max-md:min-h-11">
            hello@scalesolving.com
          </a>
        </div>
        <p className="md:mt-2">Halden is a fictional store made for this demo. No real orders or payments are involved.</p>
      </div>
    </footer>
  );
}
