# Agencia IA OS

Sistema propio para conseguir clientes de servicios de IA: portfolio de proyectos, CV público y, en las próximas fases, mercado, prospección, outreach y pipeline.

## Qué hay hoy (Fase 0)

| Pantalla | Ruta | Para qué |
|---|---|---|
| Inicio | `/` | Hoja de ruta, proyecto de práctica en curso y lo que le falta al perfil para vender. |
| Proyectos | `/proyectos` | Portfolio: proyectos reales y de práctica, cada uno con caso de estudio y plan de pasos. |
| Perfil / CV | `/perfil` | Tus datos, servicios, habilidades y contacto. |
| CV público | `/cv` y `/cv/<proyecto>` | Lo que ven los clientes. Solo aparecen los proyectos marcados como públicos. |

## Correrlo local

Doble clic en **`Iniciar Agencia IA.bat`**. Abre http://localhost:3100.

A mano:

```bash
npx prisma dev --name agencia-ia --detach   # base Postgres local
npm run dev -- -p 3100
```

Primera vez en una base vacía: `npx prisma migrate deploy` y `npm run db:seed` (el seed no pisa nada si ya hay perfil).

## Variables de entorno

| Variable | Para qué |
|---|---|
| `DATABASE_URL` | Postgres. En Railway: `${{Postgres.DATABASE_URL}}`. |
| `SHADOW_DATABASE_URL` | Solo local, para `prisma migrate dev`. |
| `APP_PASSWORD` | Contraseña del panel. Vacía = sin login (solo local). El CV público nunca pide contraseña. |

## Stack

Next.js 16 (App Router, server actions, `proxy.ts`), React 19, Tailwind v4, shadcn/ui, Prisma 7 con `@prisma/adapter-pg`, PostgreSQL.
