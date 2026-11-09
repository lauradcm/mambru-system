-- 0008 · Un borrador sin cliente se puede cancelar (fase 6, open-questions Q-76)
-- Los borradores de WhatsApp de números desconocidos (spam, consultas) deben poder descartarse;
-- con el check de 0006 la cancelación fallaba. Confirmar y entregar siguen exigiendo cliente.

alter table public.pedidos drop constraint pedidos_check1;
alter table public.pedidos add constraint pedidos_cliente_requerido
  check (estado in ('BORRADOR', 'CANCELADO') or cliente_id is not null);
