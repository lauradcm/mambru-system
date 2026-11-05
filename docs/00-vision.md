# 00 · Visión

## Problema
MIKLAM Distribuciones ensambla a mano y vende productos de papel, al por mayor y al por menor. Hoy gestiona pedidos, compras, inventario, producción y ventas con registros manuales, mensajes de WhatsApp y un Excel de ventas que no se conecta con nada. Por eso:

- Vende sin saber el stock real, y a veces vende de más o de menos.
- No sabe a tiempo qué materiales comprar ni a qué precio.
- No puede comparar lo producido con la meta ni medir mermas.
- No tiene base para estimar la demanda de los próximos meses.

## Objetivos (de la tesis)
| ID | Objetivo |
| --- | --- |
| OG | Desarrollar un ERP web que optimice la gestión operativa integrando los flujos de información. |
| OS1 | Mejorar la gestión de pedidos: registro, control y seguimiento. |
| OS2 | Optimizar la planificación de compras de materiales. |
| OS3 | Incrementar la precisión del proceso de producción. |
| OS4 | Mejorar la planificación de ventas con el histórico y la estimación de la demanda. |

## Usuarios
| Rol | Quién es | Qué necesita |
| --- | --- | --- |
| Administrador | Dueña o encargada | Ver todo: compras y precios, reportes, metas, usuarios. Decidir qué comprar y cuánto producir. |
| Trabajador | Personal de planta | Pantallas grandes y simples en tableta: recibir materiales, producir, alistar y entregar pedidos. Nunca ve precios de compra. |
| WhatsApp (sistema externo) | Clientes que escriben a la empresa | Que su mensaje se convierta en un pedido borrador sin intervención. |

## Propuesta de valor
Un solo lugar donde cada pedido, compra, lote y entrega mueve el stock automáticamente y sin errores, con una interfaz cálida y fácil, propia de la marca Mambrú.

## Alcance
33 requisitos funcionales en 6 módulos y 14 no funcionales (capítulo 4 de la tesis): Seguridad y usuarios, Compras, Inventario y catálogo, Producción, Pedidos y ventas, Reportes y planificación.

**Fuera de alcance:** facturación electrónica SUNAT (solo comprobante interno), recursos humanos, finanzas, app móvil nativa, envío de mensajes de WhatsApp desde el sistema.
