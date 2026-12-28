"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AREAS, SERVICES, addDays, deposit, fmtDate, freeSlots, hhmm, longDate, money, nextFree, openBlocks, serviceById, type Now } from "@/lib/azahar";
import { Branch } from "./branch";
import { saveBookings, useBookings } from "./use-bookings";
import s from "./azahar.module.css";

type Pick = { date: string; start: number };

export function Site({ now, contact }: { now: Now; contact: string }) {
  const bookings = useBookings();
  const [serviceId, setServiceId] = useState("limpieza");
  const [day, setDay] = useState<string | null>(null);
  const [slot, setSlot] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [done, setDone] = useState<(Pick & { service: string; name: string }) | null>(null);
  const bookingRef = useRef<HTMLElement>(null);

  const service = serviceById(serviceId);
  const soonest = nextFree(service.min, now, bookings);
  const heroNext = nextFree(60, now, bookings);
  const date = day ?? soonest?.date ?? now.date;
  const slots = freeSlots(date, service.min, now, bookings);
  const days = Array.from({ length: 14 }, (_, i) => addDays(now.date, i));

  const toBooking = () => bookingRef.current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  const choose = (id: string, pick?: Pick) => {
    setServiceId(id);
    setDay(pick?.date ?? null);
    setSlot(pick?.start ?? null);
    setDone(null);
    toBooking();
  };
  const confirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (slot === null || !slots.includes(slot) || !name.trim()) return;
    const b = { date, start: slot, service: serviceId, name: name.trim() };
    saveBookings([...bookings, b]);
    setDone(b);
    setSlot(null);
  };

  return (
    <>
      <p className={s.sample}>
        Web de muestra. Azahar no es un negocio real. <Link href="/demos/azahar/panel">Ver el panel de la dueña</Link>
      </p>

      <header className={s.hero}>
        <nav className={s.nav} aria-label="Principal">
          <span className={s.logo}>Azahar</span>
          <a href="#servicios">Servicios</a>
          <a href="#visita">Dónde estamos</a>
          <a href="#turnos" className={s.navCta}>Sacar turno</a>
        </nav>
        <Branch className={s.branch} />
        <div className={s.heroText}>
          <h1>
            Una hora <em>para vos</em>, en Yerba Buena
          </h1>
          <p>Rostro, cuerpo y depilación láser. Mirá los precios, elegí el horario y reservá ahora, sin esperar que te contesten.</p>
          {heroNext && (
            <button className={s.next} onClick={() => choose("limpieza", heroNext)}>
              <span>Primer turno libre</span>
              <strong>
                {heroNext.date === now.date ? "Hoy" : longDate(heroNext.date)}, {hhmm(heroNext.start)}
              </strong>
            </button>
          )}
        </div>
      </header>

      <main>
        <section id="servicios" className={s.section}>
          <h2>Servicios y precios</h2>
          <div className={s.menu}>
            {AREAS.map((area) => (
              <div key={area} className={s.area}>
                <h3>{area}</h3>
                <ul>
                  {SERVICES.filter((x) => x.area === area).map((x) => (
                    <li key={x.id}>
                      <button onClick={() => choose(x.id)}>
                        <span className={s.svcName}>{x.name}</span>
                        <span className={s.svcPrice}>{money(x.price)}</span>
                        <span className={s.svcDetail}>
                          {x.detail} {x.min} min.
                        </span>
                        <span className={s.svcGo}>Reservar</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className={s.pack}>
            <strong>Pack láser:</strong> pagás 5 sesiones y te llevás 6. Nosotras llevamos la cuenta de las que te quedan.
          </p>
        </section>

        <section id="turnos" ref={bookingRef} className={s.booking}>
          <div className={s.bookingInner}>
            <h2>Sacá tu turno</h2>
            {done ? (
              <Done done={done} today={done.date === now.date} onAgain={() => setDone(null)} />
            ) : (
              <form onSubmit={confirm} className={s.form}>
                <div className={s.pickers}>
                  <label className={s.field}>
                    Servicio
                    <select
                      value={serviceId}
                      onChange={(e) => {
                        setServiceId(e.target.value);
                        setDay(null);
                        setSlot(null);
                      }}
                    >
                      {AREAS.map((a) => (
                        <optgroup key={a} label={a}>
                          {SERVICES.filter((x) => x.area === a).map((x) => (
                            <option key={x.id} value={x.id}>
                              {x.area === "Láser" ? `Láser: ${x.name.toLowerCase()}` : x.name} · {money(x.price)}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </label>

                  <fieldset className={s.field}>
                    <legend>Día</legend>
                    <div className={s.days}>
                      {days.map((d) => {
                        const closed = !openBlocks(d).length;
                        const none = closed || !freeSlots(d, service.min, now, bookings).length;
                        return (
                          <button
                            type="button"
                            key={d}
                            disabled={none}
                            aria-pressed={d === date}
                            aria-label={`${longDate(d)}${closed ? ", cerrado" : none ? ", completo" : ""}`}
                            onClick={() => {
                              setDay(d);
                              setSlot(null);
                            }}
                          >
                            <span>{fmtDate(d, { weekday: "short" }).replace(".", "")}</span>
                            <b>{Number(d.slice(8))}</b>
                            <small>{closed ? "cerrado" : none ? "completo" : "libre"}</small>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  <fieldset className={s.field}>
                    <legend>Horario del {longDate(date)}</legend>
                    <div className={s.slots}>
                      {slots.map((t) => (
                        <button type="button" key={t} aria-pressed={t === slot} onClick={() => setSlot(t)}>
                          {hhmm(t)}
                        </button>
                      ))}
                      {!slots.length && <p>No quedan horarios ese día. Probá con otro.</p>}
                    </div>
                  </fieldset>
                </div>

                <div className={s.summary}>
                  <p className={s.sumName}>{service.name}</p>
                  <p>{slot === null ? "Elegí un horario" : `${longDate(date)}, ${hhmm(slot)}`}</p>
                  <dl>
                    <div>
                      <dt>Precio</dt>
                      <dd>{money(service.price)}</dd>
                    </div>
                    <div>
                      <dt>Seña para reservar</dt>
                      <dd>{money(deposit(service.price))}</dd>
                    </div>
                  </dl>
                  <label className={s.field}>
                    Tu nombre
                    <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoComplete="off" required />
                  </label>
                  <button className={s.primary} disabled={slot === null}>
                    Simular pago y reservar
                  </button>
                  <small>Es una muestra: no se cobra nada y tu nombre queda solo en este dispositivo.</small>
                </div>
              </form>
            )}
          </div>
        </section>

        <section id="visita" className={`${s.section} ${s.visit}`}>
          <div>
            <h2>Dónde estamos</h2>
            <p>Avenida Aconquija, Yerba Buena, Tucumán.</p>
          </div>
          <dl className={s.hours}>
            <div>
              <dt>Lunes a viernes</dt>
              <dd>9 a 13 y 16 a 20</dd>
            </div>
            <div>
              <dt>Sábados</dt>
              <dd>9 a 13</dd>
            </div>
            <div>
              <dt>Domingos y feriados</dt>
              <dd>Cerrado</dd>
            </div>
          </dl>
          <div>
            <h3>Si no podés venir</h3>
            <p>Avisanos hasta 24 horas antes y pasamos la seña a otro día.</p>
          </div>
        </section>
      </main>

      <footer className={s.offer}>
        <div>
          <h2>¿Tenés una estética?</h2>
          <p>Esta web la hice para mostrarte cómo sería la tuya, con tus servicios, tus fotos y tus colores.</p>
        </div>
        <div className={s.offerLinks}>
          <a href={contact} className={s.primary}>
            Quiero una así
          </a>
          <Link href="/demos/azahar/panel">Ver el panel de la dueña</Link>
        </div>
      </footer>
    </>
  );
}

function Done({ done, today, onAgain }: { done: Pick & { service: string; name: string }; today: boolean; onAgain: () => void }) {
  const sv = serviceById(done.service);
  return (
    <div className={s.done} role="status">
      <div>
        <p className={s.doneTitle}>Listo, {done.name.split(" ")[0]}. Tu turno está reservado.</p>
        <p>
          {sv.name}, {longDate(done.date)} a las {hhmm(done.start)}.
        </p>
        <div className={s.doneLinks}>
          <Link href={`/demos/azahar/panel?dia=${done.date}`} className={s.primary}>
            Ver cómo le aparece a la dueña
          </Link>
          <button onClick={onAgain} className={s.textBtn}>
            Sacar otro turno
          </button>
        </div>
      </div>
      <figure className={s.phone}>
        <figcaption>{today ? "El aviso que recibiría por WhatsApp" : "El recordatorio que recibiría por WhatsApp un día antes"}</figcaption>
        <p className={s.bubble}>
          ¡Hola {done.name.split(" ")[0]}! Te esperamos {today ? "hoy" : "mañana"} a las {hhmm(done.start)} para tu {sv.area === "Láser" ? `láser de ${sv.name.toLowerCase()}` : sv.name.toLowerCase()} 🌿 Si no podés venir, respondé
          CAMBIAR y buscamos otro horario.
        </p>
      </figure>
    </div>
  );
}
