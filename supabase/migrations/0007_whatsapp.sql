-- 0007 · Mensajes de WhatsApp (fase 6)
-- BR-021: idempotencia por wa_message_id (índice único). Solo FastAPI escribe (webhook).
-- Especificación: docs/03-data-model.md

create table public.mensajes_whatsapp (
  id uuid primary key default gen_random_uuid(),
  wa_message_id text not null unique,
  telefono text not null,
  texto text,
  pedido_id uuid references public.pedidos,
  recibido_en timestamptz not null default now()
);
-- Ventana de agregación por número (Q-69) y burbuja del borrador.
create index on public.mensajes_whatsapp (telefono, recibido_en desc);
create index on public.mensajes_whatsapp (pedido_id);

alter table public.mensajes_whatsapp enable row level security;

create policy "mensajes_whatsapp: ver si está activo"
  on public.mensajes_whatsapp for select to authenticated using ((select public.es_activo()));

-- Supabase concede todo por defecto a anon y authenticated: el navegador solo lee.
revoke all on public.mensajes_whatsapp from anon, authenticated;
grant select on public.mensajes_whatsapp to authenticated;
