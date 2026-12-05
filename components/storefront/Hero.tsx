export function Hero() {
  return (
    <section aria-label="Introduction" className="flex min-h-[50vh] w-full items-center bg-accent text-white">
      <div className="mx-auto w-full max-w-[1280px] px-5 py-16 sm:px-8">
        <h1 className="display text-[40px] font-semibold leading-[1.05] sm:text-[64px]">
          Everyday objects,<br /> considered.
        </h1>
        <p className="mt-4 max-w-md text-[17px] text-white/85 sm:text-[19px]">
          Audio, workspace and home essentials, made to last.
        </p>
      </div>
    </section>
  );
}
