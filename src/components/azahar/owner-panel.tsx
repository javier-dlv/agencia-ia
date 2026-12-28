"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PACKS, SLEEPING, addDays, agenda, deposit, hhmm, longDate, money, openBlocks, serviceById, type Now } from "@/lib/azahar";
import { saveBookings, useBookings } from "./use-bookings";
import s from "./azahar.module.css";

type Row = { start: number; end: number; service?: string; client?: string; mine?: boolean };

export function OwnerPanel({ now }: { now: Now }) {
  const bookings = useBookings();
  const asked = useSearchParams().get("dia") ?? "";
  const firstOpen = Array.from({ length: 10 }, (_, i) => addDays(now.date, i)).find((d) => openBlocks(d).length) ?? now.date;
  const [date, setDate] = useState(/^\d{4}-\d{2}-\d{2}$/.test(asked) && !Number.isNaN(Date.parse(asked)) ? asked : firstOpen);
  const [came, setCame] = useState<Record<string, "vino" | "falto">>({});
  const [packs, setPacks] = useState(PACKS);
  const [openMsg, setOpenMsg] = useState<string | null>(null);

  const list = agenda(date, bookings);
  const blocks = openBlocks(date);
  const total = list.reduce((a, x) => a + serviceById(x.service).price, 0);
  const deposits = list.reduce((a, x) => a + deposit(serviceById(x.service).price), 0);

  // Intercala los huecos libres entre los turnos
  const rows: Row[] = [];
  let freeMin = 0;
  for (const [open, close] of blocks) {
    let t = open;
    for (const a of list.filter((x) => x.start >= open && x.start < close)) {
      if (a.start > t) {
        rows.push({ start: t, end: a.start });
        freeMin += a.start - t;
      }
      const end = a.start + serviceById(a.service).min;
      rows.push({ ...a, end });
      t = end;
    }
    if (t < close) {
      rows.push({ start: t, end: close });
      freeMin += close - t;
    }
  }

  return (
    <>
      <p className={s.sample}>
        Panel de muestra con clientas inventadas. <Link href="/demos/azahar">Volver a la web</Link>
      </p>
      <div className={s.panel}>
        <header className={s.panelHead}>
          <div>
            <span className={s.logo}>Azahar</span>
            <h1>{date === now.date ? "Hoy" : longDate(date)}</h1>
          </div>
          <div className={s.dayNav}>
            <button onClick={() => setDate(addDays(date, -1))}>Anterior</button>
            <button onClick={() => setDate(now.date)}>Hoy</button>
            <button onClick={() => setDate(addDays(date, 1))}>Siguiente</button>
          </div>
        </header>

        <dl className={s.kpis}>
          <div>
            <dt>Turnos</dt>
            <dd>{list.length}</dd>
          </div>
          <div>
            <dt>Ingreso previsto</dt>
            <dd>{money(total)}</dd>
          </div>
          <div>
            <dt>Señas cobradas</dt>
            <dd>{money(deposits)}</dd>
          </div>
          <div>
            <dt>Horas sin vender</dt>
            <dd>{(freeMin / 60).toLocaleString("es-AR")}</dd>
          </div>
        </dl>

        <div className={s.panelGrid}>
          <section>
            <h2>Agenda</h2>
            {!blocks.length && <p className={s.closed}>Cerrado.</p>}
            <ol className={s.agenda}>
              {rows.map((r) => {
                if (!r.service)
                  return (
                    <li key={r.start} className={s.gap}>
                      <time>{hhmm(r.start)}</time>
                      <span>Libre hasta las {hhmm(r.end)}</span>
                    </li>
                  );
                const key = `${date}-${r.start}`;
                return (
                  <li key={r.start} className={r.mine ? s.mine : undefined}>
                    <time>{hhmm(r.start)}</time>
                    <div>
                      <strong>{r.client}</strong>
                      <span>
                        {serviceById(r.service).name}
                        {r.mine && " · reservado desde la web"}
                      </span>
                    </div>
                    <div className={s.came}>
                      <button aria-pressed={came[key] === "vino"} onClick={() => setCame({ ...came, [key]: "vino" })}>
                        Vino
                      </button>
                      <button aria-pressed={came[key] === "falto"} onClick={() => setCame({ ...came, [key]: "falto" })}>
                        Faltó
                      </button>
                    </div>
                  </li>
                );
              })}
            </ol>
            {bookings.length > 0 && (
              <button className={s.textBtn} onClick={() => saveBookings([])}>
                Borrar mis turnos de prueba
              </button>
            )}
          </section>

          <aside>
            <section>
              <h2>Packs en curso</h2>
              <ul className={s.packs}>
                {packs.map((p, i) => (
                  <li key={p.client}>
                    <div>
                      <strong>{p.client}</strong>
                      <span>
                        {serviceById(p.service).name}, {p.done} de {p.total}
                      </span>
                      <span className={s.dots} aria-hidden="true">
                        {Array.from({ length: p.total }, (_, k) => (
                          <i key={k} data-on={k < p.done || undefined} />
                        ))}
                      </span>
                    </div>
                    <button disabled={p.done >= p.total} onClick={() => setPacks(packs.map((x, k) => (k === i ? { ...x, done: x.done + 1 } : x)))}>
                      {p.done >= p.total ? "Completo" : "Sumar sesión"}
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2>Hace rato que no vienen</h2>
              <ul className={s.packs}>
                {SLEEPING.map((c) => (
                  <li key={c.client}>
                    <div>
                      <strong>{c.client}</strong>
                      <span>
                        {serviceById(c.service).name}, hace {c.days} días
                      </span>
                      {openMsg === c.client && (
                        <p className={s.bubble}>
                          ¡Hola {c.client.split(" ")[0]}! ¿Cómo estás? Ya pasaron unos meses de tu último turno. Esta semana tenemos lugar, ¿querés que te
                          reserve uno?
                        </p>
                      )}
                    </div>
                    <button aria-expanded={openMsg === c.client} onClick={() => setOpenMsg(openMsg === c.client ? null : c.client)}>
                      {openMsg === c.client ? "Cerrar" : "Ver mensaje"}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </>
  );
}
