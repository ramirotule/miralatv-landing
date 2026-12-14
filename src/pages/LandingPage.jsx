import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Button } from "../components/Button.jsx";
import { SiteFooter } from "../components/SiteFooter.jsx";
import { SiteHeader } from "../components/SiteHeader.jsx";
import { devices, faqs, plans, ticker, tiles, waLink } from "../content.js";

function Dots({ items, className = "" }) {
  return (
    <ul className={`grid gap-2 ${className}`}>
      {items.map((item) => (
        <li key={item} className="relative pl-[22px] text-[#e7e7ee]">
          <span className="absolute top-[0.55em] left-0 size-2 rounded-full bg-lime" aria-hidden="true" />
          {item}
        </li>
      ))}
    </ul>
  );
}

function CheckList({ items }) {
  return (
    <ul className="grid gap-3">
      {items.map((item) => (
        <li key={item.strong} className="relative pl-[30px] text-[#e7e7ee]">
          {item.out ? (
            <span className="absolute top-[0.15em] left-0 grid size-[18px] place-items-center rounded-full bg-[#ff3347]" aria-hidden="true">
              <svg viewBox="0 0 18 18" className="size-[18px]">
                <path d="M5.4 5.4l7.2 7.2M12.6 5.4l-7.2 7.2" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </span>
          ) : (
            <span className="absolute top-[0.15em] left-0 grid size-[18px] place-items-center rounded-full bg-lime" aria-hidden="true">
              <svg viewBox="0 0 18 18" className="size-[18px]">
                <path d="M4.8 9.2 7.5 12 13.2 6.2" fill="none" stroke="#0c0c10" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          )}
          <strong className="font-extrabold text-white">{item.strong}</strong>
          {item.rest}
        </li>
      ))}
    </ul>
  );
}

function TileCopy({ tile, lpf = false }) {
  return (
    <div>
      {lpf ? (
        <div className="flex items-center gap-3">
          <img className="h-auto w-[58px] rounded-lg" src="/images/lpf.png" alt="Liga Profesional de Fútbol" width="58" height="86" />
          <p className="text-[13px] font-extrabold tracking-[0.08em] text-lime uppercase">{tile.kicker}</p>
        </div>
      ) : (
        <p className="text-[13px] font-extrabold tracking-[0.08em] text-lime uppercase">{tile.kicker}</p>
      )}
      <h3 className="mt-2 mb-2.5 text-[28px] leading-[1.1] font-extrabold">{tile.title}</h3>
      <p className="text-muted">{tile.text}</p>
      <Dots items={tile.items} className="mt-3.5" />
    </div>
  );
}

function FaqList() {
  const [openId, setOpenId] = useState(null);

  return (
    <div>
      {faqs.map((item) => {
        const open = openId === item.id;
        return (
          <article key={item.id} className="border-b border-white/10">
            <button
              type="button"
              className="relative w-full cursor-pointer border-0 bg-transparent py-5 pr-9 text-left text-xl font-extrabold"
              aria-expanded={open}
              onClick={() => setOpenId(open ? null : item.id)}
            >
              {item.q}
              <span className="absolute top-1/2 right-0 h-3.5 w-3.5 -translate-y-1/2" aria-hidden="true">
                <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 rounded-sm bg-white" />
                <span className={`absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 rounded-sm bg-white ${open ? "opacity-0" : ""}`} />
              </span>
            </button>
            {open ? (
              <div className="max-w-[62ch] pb-[18px] text-muted">
                {item.kind === "checks" ? <CheckList items={item.items} /> : <p>{item.text}</p>}
              </div>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}

const tileFrame = "overflow-hidden rounded-[28px] border border-white/10 bg-card p-[22px]";

export function LandingPage() {
  const { hash } = useLocation();

  useEffect(() => {
    document.title = "miralaTV — Todo lo que querés ver";
  }, []);

  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el) el.scrollIntoView();
  }, [hash]);

  const movies = tiles[0];
  const series = tiles[1];
  const tv = tiles[2];
  const futbol = tiles[3];
  const loop = [...ticker, ...ticker];

  return (
    <>
      <a
        className="absolute top-[-40px] left-3 z-20 bg-white px-3 py-2 text-black focus:top-3"
        href="#contenido"
      >
        Saltar al contenido
      </a>

      <div className="bg-lime px-4 py-2.5 text-center text-sm font-bold tracking-[0.01em] text-ink">
        <p>TV argentina $9.999 · Cine $9.999 · Combo cine + canales $16.999</p>
      </div>

      <SiteHeader />

      <main id="contenido">
        <section
          id="inicio"
          className="relative flex min-h-0 flex-col items-stretch overflow-hidden bg-[radial-gradient(900px_520px_at_78%_18%,rgba(163,239,54,0.18),transparent_62%),radial-gradient(700px_480px_at_12%_80%,rgba(163,239,54,0.08),transparent_70%),linear-gradient(180deg,#14180c_0%,#0c0c10_58%)] wide:block wide:min-h-[calc(100svh-42px)]"
        >
          <div className="relative wide:absolute wide:inset-0" aria-hidden="true">
            <div className="absolute -right-10 top-20 hidden size-[280px] rounded-full bg-[rgba(163,239,54,0.28)] blur-[20px] desk:block" />
            <div className="absolute top-[18%] left-[8%] hidden size-[180px] rounded-full bg-[rgba(163,239,54,0.1)] blur-[20px] desk:block" />
            <div className="relative mx-auto mt-4 w-[min(260px,68%)] desk:mt-7 desk:w-[min(280px,46%)] wide:absolute wide:top-[88px] wide:right-[7%] wide:mx-0 wide:mt-0 wide:w-[min(360px,32vw)]">
              <img src="/images/home-app.png" alt="" width="562" height="998" className="h-auto w-full" />
            </div>
          </div>

          <div className="relative z-[1] w-full px-5 pt-2 pb-14 desk:px-12 desk:pt-7 desk:pb-[72px] wide:w-[min(640px,54%)] wide:pt-[120px]">
            <p className="mb-3 text-[13px] font-extrabold tracking-[0.14em] text-lime uppercase">Suscripción · Argentina</p>
            <h1 className="max-w-[11em] text-[clamp(40px,5.4vw,68px)] leading-[1.05] font-extrabold tracking-[-0.04em]">
              Todo lo que querés ver.
              <span className="mt-2.5 block h-[7px] w-[min(220px,70%)] origin-left -rotate-2 rounded-full bg-lime" />
            </h1>
            <p className="mt-[18px] max-w-[42ch] text-lg text-[#e8e8ee]">
              Películas, series y los canales argentinos, con el fútbol argentino. En la Smart TV, el celular o la compu. Sin cables y sin deco.
            </p>
            <div className="mt-[26px] flex flex-wrap gap-3">
              <Button href="#que-incluye" className="min-h-[54px] px-[26px]">
                Ver qué incluye
              </Button>
            </div>
          </div>
        </section>

        <div className="overflow-hidden border-y border-white/10 bg-ink" aria-hidden="true">
          <div className="flex w-max gap-7 py-3.5 motion-safe:animate-ticker">
            {loop.map((label, index) => (
              <span key={`${label}-${index}`} className="flex items-center text-[22px] tracking-[0.08em] text-[#d9d9e2] uppercase">
                <span className="mr-7 text-lime">●</span>
                {label}
              </span>
            ))}
          </div>
        </div>

        <section id="que-incluye" className="mx-auto max-w-[1180px] scroll-mt-[88px] px-5 py-[84px]">
          <div className="mb-9 max-w-[680px]">
            <p className="mb-3 text-[13px] font-extrabold tracking-[0.14em] text-lime uppercase">De qué va</p>
            <h2 className="text-[clamp(32px,4.2vw,48px)] leading-[1.08] font-extrabold tracking-[-0.03em]">
              Películas, series y canales argentinos
            </h2>
            <p className="mt-3.5 text-muted">
              miralaTV junta el cine, las series y la tele de acá, con el fútbol argentino. Elegís la suscripción y la mirás en una sola app.
            </p>
          </div>

          <div className="grid gap-4 desk:grid-cols-[1.2fr_0.8fr]">
            <article className={`${tileFrame} desk:col-start-1 desk:grid desk:grid-cols-[0.9fr_1.1fr] desk:items-center desk:gap-[18px]`}>
              <div className="mb-[18px] min-h-0 desk:mb-0 desk:h-full">
                <img
                  src={movies.image}
                  alt={movies.alt}
                  width={movies.width}
                  height={movies.height}
                  className="h-full min-h-[240px] w-full rounded-2xl object-cover object-[center_18%]"
                />
              </div>
              <TileCopy tile={movies} />
            </article>

            <article className={`${tileFrame} desk:col-start-2`}>
              <div className="mb-4">
                <img
                  src={series.image}
                  alt={series.alt}
                  width={series.width}
                  height={series.height}
                  className="h-[190px] w-full rounded-2xl object-cover object-[center_35%]"
                />
              </div>
              <TileCopy tile={series} />
            </article>

            <article className={`${tileFrame} desk:col-start-2 desk:row-start-2`}>
              <div className="mb-[18px]">
                <img
                  src={tv.image}
                  alt={tv.alt}
                  width={tv.width}
                  height={tv.height}
                  className="block h-auto w-full rounded-2xl"
                />
              </div>
              <TileCopy tile={tv} />
            </article>

            <article className={`${tileFrame} desk:col-start-1 desk:row-start-2 desk:grid desk:h-fit desk:grid-cols-[0.9fr_1.1fr] desk:items-start desk:gap-[18px] desk:self-start`}>
              <div className="mb-[18px] overflow-hidden rounded-[18px] bg-[#111] desk:mb-0">
                <img
                  src={futbol.image}
                  alt={futbol.alt}
                  width={futbol.width}
                  height={futbol.height}
                  className="h-auto w-full rounded-2xl bg-[#111] object-contain"
                />
              </div>
              <TileCopy tile={futbol} lpf />
            </article>
          </div>
        </section>

        <section id="precios" className="mx-auto max-w-[1180px] scroll-mt-[88px] px-5 pt-5 pb-[84px]">
          <div className="mb-9 max-w-[680px]">
            <p className="mb-3 text-[13px] font-extrabold tracking-[0.14em] text-lime uppercase">Suscripción</p>
            <h2 className="text-[clamp(32px,4.2vw,48px)] leading-[1.08] font-extrabold tracking-[-0.03em]">
              Tres precios, según lo que quieras ver
            </h2>
            <p className="mt-3.5 text-muted">La tele y el cine salen lo mismo. Si querés las dos, está el combo.</p>
          </div>

          <div className="grid gap-4 desk:grid-cols-3 desk:items-stretch" role="list">
            {plans.map((plan) => (
              <article
                key={plan.id}
                role="listitem"
                className={`flex flex-col gap-3 rounded-3xl border p-6 ${
                  plan.featured
                    ? "border-[rgba(163,239,54,0.55)] bg-[linear-gradient(180deg,#24300f,#232329_48%)]"
                    : "border-white/10 bg-card"
                }`}
              >
                {plan.badge ? (
                  <p className="self-start rounded-full bg-lime px-2.5 py-1.5 text-xs font-extrabold tracking-[0.08em] text-ink uppercase">
                    {plan.badge}
                  </p>
                ) : null}
                <p className="text-sm font-bold text-muted">{plan.kicker}</p>
                <h3 className="text-[28px] leading-[1.1] font-extrabold tracking-[-0.03em]">{plan.name}</h3>
                <p className="text-[42px] leading-none font-extrabold tracking-[-0.04em]">
                  {plan.price}
                  <span className="mt-1.5 block text-sm font-bold tracking-normal text-muted">por mes</span>
                </p>
                {plan.lpf ? (
                  <div className="flex items-center gap-3">
                    <img className="h-auto w-[58px] rounded-lg" src="/images/lpf.png" alt="" width="58" height="86" />
                    <p className="font-bold text-white">{plan.for}</p>
                  </div>
                ) : (
                  <p className="font-bold text-white">{plan.for}</p>
                )}
                {plan.note ? <p className="font-extrabold text-white">{plan.note}</p> : null}
                <Dots items={plan.items} className="my-2" />
                <Button href={waLink(plan.message)} block className="mt-auto">
                  Suscribirme
                </Button>
              </article>
            ))}
          </div>
        </section>

        <section id="como" className="mx-auto grid max-w-[1180px] scroll-mt-[88px] gap-7 px-5 py-[84px]">
          <div className="max-w-[680px]">
            <p className="mb-3 text-[13px] font-extrabold tracking-[0.14em] text-lime uppercase">Cómo se mira</p>
            <h2 className="text-[clamp(32px,4.2vw,48px)] leading-[1.08] font-extrabold tracking-[-0.03em]">
              La tele de siempre, <span className="text-lime">ahora en una app</span>
            </h2>
            <p className="mt-3.5 text-muted">Internet, la app y listo. miralaTV se adapta a la pantalla que tengas a mano.</p>
          </div>
          <article className="grid gap-[18px] pt-2.5 desk:grid-cols-2 desk:items-center desk:gap-10">
            <div>
              <h3 className="max-w-[16ch] text-[clamp(36px,5vw,58px)] leading-[1.08] font-extrabold tracking-[-0.03em]">
                ¿En el living o en la calle?
              </h3>
              <p className="mt-3.5 text-muted">
                La misma cuenta en la Smart TV, el celular, la tablet o la compu. Si el televisor es viejo, un TV Box o un Chromecast alcanza.
              </p>
            </div>
            <ul className="grid grid-cols-2 gap-2.5 desk:grid-cols-3">
              {devices.map(([icon, name]) => (
                <li
                  key={name}
                  className="flex min-h-[84px] items-center gap-2.5 rounded-[18px] border border-white/10 bg-card px-4 py-4 font-extrabold"
                >
                  <span className="text-[22px] text-lime" aria-hidden="true">
                    {icon}
                  </span>
                  {name}
                </li>
              ))}
            </ul>
          </article>
        </section>

        <section id="faq" className="mx-auto max-w-[1180px] scroll-mt-[88px] px-5 py-[84px]">
          <div className="grid gap-7 desk:grid-cols-[0.8fr_1.2fr] desk:items-start desk:gap-12">
            <div>
              <p className="mb-3 text-[13px] font-extrabold tracking-[0.14em] text-lime uppercase">Preguntas</p>
              <h2 className="text-[clamp(32px,4.2vw,48px)] leading-[1.08] font-extrabold tracking-[-0.03em]">
                Lo que más nos van a preguntar
              </h2>
              <p className="mt-3.5 text-muted">Si te queda una duda, elegí un plan y suscribite. Te escribimos por WhatsApp.</p>
            </div>
            <FaqList />
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
