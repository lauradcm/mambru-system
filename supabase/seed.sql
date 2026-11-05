-- Datos de prueba (idempotentes). SOLO DESARROLLO: contraseñas conocidas.
-- Se aplica con `npm run db:push` (migraciones y luego este archivo, Q-24).

-- Q-03: en desarrollo los registros nuevos quedan activos.
update public.app_config set registro_auto_activo = true where id = 1;

-- Usuarios de prueba (contraseña: Mambru2026!). El trigger on_auth_user_created crea su perfil.
-- Las columnas de token van en '' porque Supabase Auth falla al leer NULL en ellas.
with usuarios (id, correo, nombre) as (
  values
    ('a0000000-0000-4000-8000-000000000001'::uuid, 'admin@mambru.test', 'Laura Carranza'),
    ('a0000000-0000-4000-8000-000000000002'::uuid, 'trabajador@mambru.test', 'Carlos Quispe'),
    ('a0000000-0000-4000-8000-000000000003'::uuid, 'pendiente@mambru.test', 'Rosa Huamán')
)
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change,
  email_change_token_current, phone_change, phone_change_token, reauthentication_token
)
select
  '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated', u.correo,
  extensions.crypt('Mambru2026!', extensions.gen_salt('bf')), now(),
  '{"provider": "email", "providers": ["email"]}', jsonb_build_object('nombre', u.nombre),
  now(), now(), '', '', '', '', '', '', '', ''
from usuarios u
on conflict (id) do nothing;

insert into auth.identities (
  id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at
)
select
  gen_random_uuid(), u.id::text, u.id,
  jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
  'email', now(), now(), now()
from auth.users u
where u.id in (
  'a0000000-0000-4000-8000-000000000001',
  'a0000000-0000-4000-8000-000000000002',
  'a0000000-0000-4000-8000-000000000003'
)
on conflict (provider_id, provider) do nothing;

-- Rol y estado de cada usuario de prueba (el trigger siempre crea TRABAJADOR).
update public.perfiles p
set rol = v.rol::public.rol_usuario, activo = v.activo
from (
  values
    ('a0000000-0000-4000-8000-000000000001'::uuid, 'ADMINISTRADOR', true),
    ('a0000000-0000-4000-8000-000000000002'::uuid, 'TRABAJADOR', true),
    ('a0000000-0000-4000-8000-000000000003'::uuid, 'TRABAJADOR', false)
) as v (id, rol, activo)
where p.id = v.id;

-- ── Fase 2 · Catálogo e inventario ────────────────────────────────────────────────────────────
-- Ids fijos para que el seed sea idempotente. El stock inicial entra como AJUSTE con motivo
-- (BR-010): así el historial cuadra con el stock y nunca se escribe stock sin movimiento.
insert into public.materiales (id, codigo, nombre, unidad, stock_minimo) values
  ('b0000000-0000-4000-8000-000000000001', 'MAT-001', 'Hojas bond A4 75 g', 'hoja', 2000),
  ('b0000000-0000-4000-8000-000000000002', 'MAT-002', 'Cartulina dúplex 300 g', 'pliego', 150),
  ('b0000000-0000-4000-8000-000000000003', 'MAT-003', 'Papel kraft 90 g', 'pliego', 200),
  ('b0000000-0000-4000-8000-000000000004', 'MAT-004', 'Pegamento blanco', 'kg', 5),
  ('b0000000-0000-4000-8000-000000000005', 'MAT-005', 'Cinta de embalaje 48 mm', 'rollo', 10),
  ('b0000000-0000-4000-8000-000000000006', 'MAT-006', 'Asa de papel retorcido', 'unidad', 500),
  ('b0000000-0000-4000-8000-000000000007', 'MAT-007', 'Tinta para impresión', 'litro', 2),
  ('b0000000-0000-4000-8000-000000000008', 'MAT-008', 'Caja de cartón corrugado', 'unidad', 30)
on conflict (id) do nothing;

insert into public.productos (id, codigo, nombre, categoria, precio_venta, es_impreso) values
  ('c0000000-0000-4000-8000-000000000001', 'PRD-001', 'Bolsa kraft mediana con asa', 'Bolsas', 1.20, false),
  ('c0000000-0000-4000-8000-000000000002', 'PRD-002', 'Bolsa kraft impresa con logo', 'Bolsas', 1.80, true),
  ('c0000000-0000-4000-8000-000000000003', 'PRD-003', 'Caja de regalo de cartulina', 'Cajas', 3.50, false),
  ('c0000000-0000-4000-8000-000000000004', 'PRD-004', 'Sobre manila A4', 'Sobres', 0.60, false),
  ('c0000000-0000-4000-8000-000000000005', 'PRD-005', 'Block de notas impreso', 'Papelería', 4.50, true)
on conflict (id) do nothing;

insert into public.recetas (producto_id, material_id, cantidad_por_unidad) values
  ('c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000003', 0.500),
  ('c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000006', 2),
  ('c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000004', 0.010),
  ('c0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000003', 0.500),
  ('c0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000006', 2),
  ('c0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000004', 0.010),
  ('c0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000007', 0.005),
  ('c0000000-0000-4000-8000-000000000003', 'b0000000-0000-4000-8000-000000000002', 1),
  ('c0000000-0000-4000-8000-000000000003', 'b0000000-0000-4000-8000-000000000004', 0.020),
  ('c0000000-0000-4000-8000-000000000004', 'b0000000-0000-4000-8000-000000000003', 0.250),
  ('c0000000-0000-4000-8000-000000000004', 'b0000000-0000-4000-8000-000000000004', 0.005),
  ('c0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000001', 50),
  ('c0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000002', 2),
  ('c0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000004', 0.015),
  ('c0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000007', 0.010)
on conflict (producto_id, material_id) do nothing;

-- Stock inicial: solo a los ítems sin ningún movimiento (idempotente). Varios quedan cerca o
-- por debajo del mínimo para ver los tres colores de la barra de nivel.
with inicial (id, cantidad) as (
  values
    ('b0000000-0000-4000-8000-000000000001'::uuid, 5000::numeric),
    ('b0000000-0000-4000-8000-000000000002'::uuid, 170),
    ('b0000000-0000-4000-8000-000000000003'::uuid, 900),
    ('b0000000-0000-4000-8000-000000000004'::uuid, 4),
    ('b0000000-0000-4000-8000-000000000005'::uuid, 24),
    ('b0000000-0000-4000-8000-000000000006'::uuid, 1200),
    ('b0000000-0000-4000-8000-000000000007'::uuid, 2.2),
    ('b0000000-0000-4000-8000-000000000008'::uuid, 60)
),
actualizados as (
  update public.materiales m set stock_actual = i.cantidad
  from inicial i
  where m.id = i.id
    and not exists (select 1 from public.movimientos_inventario mi where mi.material_id = m.id)
  returning m.id, m.stock_actual
)
insert into public.movimientos_inventario
  (tipo_item, material_id, tipo, cantidad, stock_resultante, motivo, origen, creado_por)
select 'MATERIAL', a.id, 'AJUSTE', a.stock_actual, a.stock_actual,
  'Inventario inicial (datos de ejemplo)', 'AJUSTE', 'a0000000-0000-4000-8000-000000000001'
from actualizados a;

with inicial (id, cantidad) as (
  values
    ('c0000000-0000-4000-8000-000000000001'::uuid, 300::numeric),
    ('c0000000-0000-4000-8000-000000000002'::uuid, 120),
    ('c0000000-0000-4000-8000-000000000003'::uuid, 45),
    ('c0000000-0000-4000-8000-000000000004'::uuid, 500),
    ('c0000000-0000-4000-8000-000000000005'::uuid, 30)
),
actualizados as (
  update public.productos p set stock_actual = i.cantidad
  from inicial i
  where p.id = i.id
    and not exists (select 1 from public.movimientos_inventario mi where mi.producto_id = p.id)
  returning p.id, p.stock_actual
)
insert into public.movimientos_inventario
  (tipo_item, producto_id, tipo, cantidad, stock_resultante, motivo, origen, creado_por)
select 'PRODUCTO', a.id, 'AJUSTE', a.stock_actual, a.stock_actual,
  'Inventario inicial (datos de ejemplo)', 'AJUSTE', 'a0000000-0000-4000-8000-000000000001'
from actualizados a;


-- ── Fase 3 · Compras ──────────────────────────────────────────────────────────────────────────
-- RUC de prueba (11 dígitos, no corresponden a empresas reales).
insert into public.proveedores (id, razon_social, ruc, contacto_nombre, telefono, correo) values
  ('d0000000-0000-4000-8000-000000000001', 'Papelera Andina S.A.C.', '20512345671',
   'Miguel Torres', '987654321', 'ventas@papeleraandina.test'),
  ('d0000000-0000-4000-8000-000000000002', 'Distribuidora Lima Papel E.I.R.L.', '20498765432',
   'Ana Rojas', '912345678', 'pedidos@limapapel.test'),
  ('d0000000-0000-4000-8000-000000000003', 'Insumos Gráficos del Sur S.A.C.', '20601234567',
   'Jorge Mamani', '956789123', 'contacto@graficosdelsur.test'),
  ('d0000000-0000-4000-8000-000000000004', 'Embalajes Rímac S.R.L.', '20555666777',
   'Lucía Flores', '934567890', 'ventas@embalajesrimac.test')
on conflict (id) do nothing;

-- Cada material lo ofrecen dos proveedores (para la vista "Comparar").
insert into public.proveedor_materiales (proveedor_id, material_id)
select ('d0000000-0000-4000-8000-00000000000' || p)::uuid, ('b0000000-0000-4000-8000-00000000000' || m)::uuid
from (values (1, 1), (1, 2), (1, 3),
             (2, 1), (2, 3), (2, 5), (2, 6), (2, 7), (2, 8),
             (3, 2), (3, 4), (3, 7),
             (4, 4), (4, 5), (4, 6), (4, 8)) as v (p, m)
on conflict do nothing;

-- Dos cotizaciones por material y proveedor (precio por millar; el unitario lo calcula la base,
-- BR-006): la reciente y una de hace unos 2 meses, para el gráfico "Historial de precio".
insert into public.cotizaciones (id, proveedor_id, material_id, fecha, precio_millar, creado_por)
select ('e0000000-0000-4000-8000-0000000000' || lpad(v.n::text, 2, '0'))::uuid,
  ('d0000000-0000-4000-8000-00000000000' || v.p)::uuid,
  ('b0000000-0000-4000-8000-00000000000' || v.m)::uuid,
  current_date - v.dias, v.millar, 'a0000000-0000-4000-8000-000000000001'
from (values
  (1, 1, 1, 30, 45.00),     (2, 2, 1, 10, 48.50),      -- Hojas bond A4
  (3, 1, 2, 28, 820.00),    (4, 3, 2, 12, 790.00),     -- Cartulina dúplex
  (5, 1, 3, 25, 350.00),    (6, 2, 3, 8, 365.00),      -- Papel kraft
  (7, 3, 4, 20, 12500.00),  (8, 4, 4, 6, 11800.00),    -- Pegamento (por kg)
  (9, 2, 5, 18, 4800.00),   (10, 4, 5, 5, 4500.00),    -- Cinta de embalaje
  (11, 2, 6, 22, 65.00),    (12, 4, 6, 9, 60.00),      -- Asa de papel
  (13, 2, 7, 26, 88000.00), (14, 3, 7, 7, 85000.00),   -- Tinta (por litro)
  (15, 2, 8, 15, 1600.00),  (16, 4, 8, 4, 1500.00),    -- Caja de cartón
  -- Cotizaciones anteriores de cada par
  (17, 1, 1, 75, 43.00),    (18, 2, 1, 60, 49.00),
  (19, 1, 2, 70, 780.00),   (20, 3, 2, 62, 805.00),
  (21, 1, 3, 68, 340.00),   (22, 2, 3, 55, 360.00),
  (23, 3, 4, 66, 12000.00), (24, 4, 4, 50, 12200.00),
  (25, 2, 5, 64, 4600.00),  (26, 4, 5, 52, 4700.00),
  (27, 2, 6, 72, 62.00),    (28, 4, 6, 58, 63.00),
  (29, 2, 7, 74, 90000.00), (30, 3, 7, 57, 82000.00),
  (31, 2, 8, 61, 1550.00),  (32, 4, 8, 49, 1580.00)
) as v (n, p, m, dias, millar)
on conflict (id) do nothing;

-- Dos compras pendientes (como las registraría POST /compras: total = Σ cantidad × precio).
insert into public.compras (id, proveedor_id, fecha, total, creado_por)
select v.id, v.proveedor, current_date - v.dias, v.total, 'a0000000-0000-4000-8000-000000000001'
from (values
  ('f0000000-0000-4000-8000-000000000001'::uuid, 'd0000000-0000-4000-8000-000000000001'::uuid, 2, 610.00),
  ('f0000000-0000-4000-8000-000000000002'::uuid, 'd0000000-0000-4000-8000-000000000004'::uuid, 1, 240.00)
) as v (id, proveedor, dias, total)
-- Sin `on conflict`: así una nueva corrida no consume números de compras_seq.
where not exists (select 1 from public.compras c where c.id = v.id);

insert into public.compra_items (compra_id, material_id, cantidad, precio_unitario) values
  ('f0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000001', 10000, 0.0450),
  ('f0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000002', 200, 0.8000),
  ('f0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000005', 20, 4.5000),
  ('f0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000008', 100, 1.5000)
on conflict (compra_id, material_id) do nothing;

-- ── Fase 4 · Producción ───────────────────────────────────────────────────────────────────────
-- Metas por producto y periodo (BR-019), vigentes desde una fecha fija para ser idempotentes.
insert into public.metas_produccion (producto_id, periodo, cantidad, vigente_desde)
select ('c0000000-0000-4000-8000-00000000000' || v.p)::uuid, v.periodo::public.periodo_meta,
  v.cantidad, date '2026-01-01'
from (values
  (1, 'DIARIA', 200), (1, 'SEMANAL', 1000), (1, 'MENSUAL', 4000),   -- Bolsa kraft mediana
  (2, 'DIARIA', 100), (2, 'SEMANAL', 500),  (2, 'MENSUAL', 2000),   -- Bolsa impresa
  (3, 'DIARIA', 30),  (3, 'SEMANAL', 150),  (3, 'MENSUAL', 600),    -- Caja de regalo
  (4, 'DIARIA', 300), (4, 'SEMANAL', 1500), (4, 'MENSUAL', 6000),   -- Sobre manila
  (5, 'DIARIA', 20),  (5, 'SEMANAL', 100),  (5, 'MENSUAL', 400)     -- Block impreso
) as v (p, periodo, cantidad)
on conflict (producto_id, periodo, vigente_desde) do nothing;

-- Tres lotes terminados en el mes de la primera siembra, con sus movimientos (como los dejaría
-- la API: SALIDA por CONSUMO de cada material y ENTRADA por PRODUCCION del producto, BR-010).
do $$
declare
  trabajador constant uuid := 'a0000000-0000-4000-8000-000000000002';
  l record;
  c record;
  stock numeric;
begin
  for l in
    select * from (values
      ('10000000-0000-4000-8000-000000000001'::uuid, 'c0000000-0000-4000-8000-000000000001'::uuid,
       100::numeric, 98::numeric, '2 bolsas con el asa despegada', interval '3 days'),
      ('10000000-0000-4000-8000-000000000002'::uuid, 'c0000000-0000-4000-8000-000000000002'::uuid,
       50::numeric, 50::numeric, null, interval '1 day'),
      ('10000000-0000-4000-8000-000000000003'::uuid, 'c0000000-0000-4000-8000-000000000004'::uuid,
       200::numeric, 200::numeric, null, interval '2 hours')
    ) as v (id, producto, planificada, producida, causa, hace)
    where not exists (select 1 from public.lotes x where x.id = v.id)
  loop
    insert into public.lotes (id, producto_id, origen, cantidad_planificada, cantidad_producida,
      causa_diferencia, estado, creado_por, creado_en, terminado_en)
    values (l.id, l.producto, 'STOCK', l.planificada, l.producida, l.causa, 'TERMINADO',
      trabajador,
      -- Dentro del mes actual aunque hoy sea día 1.
      greatest(date_trunc('month', now()), now() - l.hace - interval '1 hour'),
      greatest(date_trunc('month', now()), now() - l.hace));

    for c in select r.material_id, r.cantidad_por_unidad * l.planificada as cantidad
             from public.recetas r where r.producto_id = l.producto
    loop
      insert into public.lote_consumos (lote_id, material_id, cantidad_esperada, cantidad_real)
      values (l.id, c.material_id, c.cantidad, c.cantidad);
      update public.materiales set stock_actual = stock_actual - c.cantidad
        where id = c.material_id returning stock_actual into stock;
      insert into public.movimientos_inventario (tipo_item, material_id, tipo, cantidad,
        stock_resultante, origen, origen_id, creado_por)
      values ('MATERIAL', c.material_id, 'SALIDA', c.cantidad, stock, 'CONSUMO', l.id, trabajador);
    end loop;

    update public.productos set stock_actual = stock_actual + l.producida,
      lotes_desde_cambio_diseno = lotes_desde_cambio_diseno + (case when es_impreso then 1 else 0 end)
      where id = l.producto returning stock_actual into stock;
    insert into public.movimientos_inventario (tipo_item, producto_id, tipo, cantidad,
      stock_resultante, origen, origen_id, creado_por)
    values ('PRODUCTO', l.producto, 'ENTRADA', l.producida, stock, 'PRODUCCION', l.id, trabajador);
  end loop;
end $$;

-- BR-012: alertas de los materiales que quedaron bajo su mínimo (como las crearía la API). Solo
-- si nunca tuvieron una: repetir el seed no revive las que ya se marcaron como leídas.
insert into public.alertas (tipo, ref_id, mensaje)
select 'STOCK_MINIMO', m.id,
  format('%s está bajo su mínimo: quedan %s %s (mínimo %s).',
    m.nombre, m.stock_actual::float8, m.unidad, m.stock_minimo::float8)
from public.materiales m
where m.stock_actual < m.stock_minimo
  and not exists (select 1 from public.alertas a where a.tipo = 'STOCK_MINIMO' and a.ref_id = m.id)
on conflict (tipo, ref_id) where not leida do nothing;
