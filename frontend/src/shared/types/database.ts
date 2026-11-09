
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "alertas": {
                  Row: {
                    "creado_en": string,"id": string,"leida": boolean,"mensaje": string,"ref_id": string,"tipo": Database["public"]['Enums']["tipo_alerta"]
                  }
                  ComputedFields: never
                  Insert: {
                    "creado_en"?: string,"id"?: string,"leida"?: boolean,"mensaje": string,"ref_id": string,"tipo": Database["public"]['Enums']["tipo_alerta"]
                  }
                  Update: {
                    "creado_en"?: string,"id"?: string,"leida"?: boolean,"mensaje"?: string,"ref_id"?: string,"tipo"?: Database["public"]['Enums']["tipo_alerta"]
                  }
                  Relationships: [
                    
                  ]
                },"app_config": {
                  Row: {
                    "id": number,"registro_auto_activo": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: number,"registro_auto_activo"?: boolean
                  }
                  Update: {
                    "id"?: number,"registro_auto_activo"?: boolean
                  }
                  Relationships: [
                    
                  ]
                },"clientes": {
                  Row: {
                    "activo": boolean,"creado_en": string,"direccion": string | null,"id": string,"nombre": string,"telefono": string | null,"tipo": Database["public"]['Enums']["tipo_cliente"]
                  }
                  ComputedFields: never
                  Insert: {
                    "activo"?: boolean,"creado_en"?: string,"direccion"?: string | null,"id"?: string,"nombre": string,"telefono"?: string | null,"tipo"?: Database["public"]['Enums']["tipo_cliente"]
                  }
                  Update: {
                    "activo"?: boolean,"creado_en"?: string,"direccion"?: string | null,"id"?: string,"nombre"?: string,"telefono"?: string | null,"tipo"?: Database["public"]['Enums']["tipo_cliente"]
                  }
                  Relationships: [
                    
                  ]
                },"comanda_historial": {
                  Row: {
                    "comanda_id": string,"creado_en": string,"creado_por": string | null,"estado": Database["public"]['Enums']["estado_comanda"],"id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "comanda_id": string,"creado_en"?: string,"creado_por"?: string | null,"estado": Database["public"]['Enums']["estado_comanda"],"id"?: never
                  }
                  Update: {
                    "comanda_id"?: string,"creado_en"?: string,"creado_por"?: string | null,"estado"?: Database["public"]['Enums']["estado_comanda"],"id"?: never
                  }
                  Relationships: [
                    {
      foreignKeyName: "comanda_historial_comanda_id_fkey"
      columns: ["comanda_id"]
isOneToOne: false
      referencedRelation: "comandas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "comanda_historial_creado_por_fkey"
      columns: ["creado_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"comandas": {
                  Row: {
                    "actualizado_en": string,"estado": Database["public"]['Enums']["estado_comanda"],"id": string,"pedido_id": string,"prioridad": number
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"estado": Database["public"]['Enums']["estado_comanda"],"id"?: string,"pedido_id": string,"prioridad": number
                  }
                  Update: {
                    "actualizado_en"?: string,"estado"?: Database["public"]['Enums']["estado_comanda"],"id"?: string,"pedido_id"?: string,"prioridad"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "comandas_pedido_id_fkey"
      columns: ["pedido_id"]
isOneToOne: true
      referencedRelation: "pedidos"
      referencedColumns: ["id"]
    }
                  ]
                },"compra_items": {
                  Row: {
                    "cantidad": number,"cantidad_recibida": number,"compra_id": string,"id": string,"material_id": string,"precio_unitario": number
                  }
                  ComputedFields: never
                  Insert: {
                    "cantidad": number,"cantidad_recibida"?: number,"compra_id": string,"id"?: string,"material_id": string,"precio_unitario": number
                  }
                  Update: {
                    "cantidad"?: number,"cantidad_recibida"?: number,"compra_id"?: string,"id"?: string,"material_id"?: string,"precio_unitario"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "compra_items_compra_id_fkey"
      columns: ["compra_id"]
isOneToOne: false
      referencedRelation: "compras"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "compra_items_material_id_fkey"
      columns: ["material_id"]
isOneToOne: false
      referencedRelation: "materiales"
      referencedColumns: ["id"]
    }
                  ]
                },"compras": {
                  Row: {
                    "codigo": string,"creado_en": string,"creado_por": string,"estado": Database["public"]['Enums']["estado_compra"],"evidencia_path": string | null,"fecha": string,"id": string,"proveedor_id": string,"total": number
                  }
                  ComputedFields: never
                  Insert: {
                    "codigo"?: string,"creado_en"?: string,"creado_por": string,"estado"?: Database["public"]['Enums']["estado_compra"],"evidencia_path"?: string | null,"fecha"?: string,"id"?: string,"proveedor_id": string,"total": number
                  }
                  Update: {
                    "codigo"?: string,"creado_en"?: string,"creado_por"?: string,"estado"?: Database["public"]['Enums']["estado_compra"],"evidencia_path"?: string | null,"fecha"?: string,"id"?: string,"proveedor_id"?: string,"total"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "compras_creado_por_fkey"
      columns: ["creado_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "compras_proveedor_id_fkey"
      columns: ["proveedor_id"]
isOneToOne: false
      referencedRelation: "proveedores"
      referencedColumns: ["id"]
    }
                  ]
                },"cotizaciones": {
                  Row: {
                    "creado_en": string,"creado_por": string,"evidencia_path": string | null,"fecha": string,"id": string,"material_id": string,"precio_millar": number,"precio_unitario": number | null,"proveedor_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "creado_en"?: string,"creado_por"?: string,"evidencia_path"?: string | null,"fecha"?: string,"id"?: string,"material_id": string,"precio_millar": number,"precio_unitario"?: never,"proveedor_id": string
                  }
                  Update: {
                    "creado_en"?: string,"creado_por"?: string,"evidencia_path"?: string | null,"fecha"?: string,"id"?: string,"material_id"?: string,"precio_millar"?: number,"precio_unitario"?: never,"proveedor_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "cotizaciones_creado_por_fkey"
      columns: ["creado_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "cotizaciones_material_id_fkey"
      columns: ["material_id"]
isOneToOne: false
      referencedRelation: "materiales"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "cotizaciones_proveedor_id_fkey"
      columns: ["proveedor_id"]
isOneToOne: false
      referencedRelation: "proveedores"
      referencedColumns: ["id"]
    }
                  ]
                },"devolucion_items": {
                  Row: {
                    "cantidad": number,"destino": Database["public"]['Enums']["destino_devolucion"],"devolucion_id": string,"producto_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cantidad": number,"destino": Database["public"]['Enums']["destino_devolucion"],"devolucion_id": string,"producto_id": string
                  }
                  Update: {
                    "cantidad"?: number,"destino"?: Database["public"]['Enums']["destino_devolucion"],"devolucion_id"?: string,"producto_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "devolucion_items_devolucion_id_fkey"
      columns: ["devolucion_id"]
isOneToOne: false
      referencedRelation: "devoluciones"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "devolucion_items_producto_id_fkey"
      columns: ["producto_id"]
isOneToOne: false
      referencedRelation: "productos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "devolucion_items_producto_id_fkey"
      columns: ["producto_id"]
isOneToOne: false
      referencedRelation: "v_stock_productos"
      referencedColumns: ["id"]
    }
                  ]
                },"devoluciones": {
                  Row: {
                    "creado_en": string,"creado_por": string,"id": string,"motivo": string,"pedido_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "creado_en"?: string,"creado_por": string,"id"?: string,"motivo": string,"pedido_id": string
                  }
                  Update: {
                    "creado_en"?: string,"creado_por"?: string,"id"?: string,"motivo"?: string,"pedido_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "devoluciones_creado_por_fkey"
      columns: ["creado_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "devoluciones_pedido_id_fkey"
      columns: ["pedido_id"]
isOneToOne: false
      referencedRelation: "pedidos"
      referencedColumns: ["id"]
    }
                  ]
                },"lote_consumos": {
                  Row: {
                    "cantidad_esperada": number,"cantidad_real": number | null,"lote_id": string,"material_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cantidad_esperada": number,"cantidad_real"?: number | null,"lote_id": string,"material_id": string
                  }
                  Update: {
                    "cantidad_esperada"?: number,"cantidad_real"?: number | null,"lote_id"?: string,"material_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "lote_consumos_lote_id_fkey"
      columns: ["lote_id"]
isOneToOne: false
      referencedRelation: "lotes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lote_consumos_material_id_fkey"
      columns: ["material_id"]
isOneToOne: false
      referencedRelation: "materiales"
      referencedColumns: ["id"]
    }
                  ]
                },"lotes": {
                  Row: {
                    "cantidad_planificada": number,"cantidad_producida": number | null,"causa_diferencia": string | null,"creado_en": string,"creado_por": string,"diferencia": number | null,"estado": Database["public"]['Enums']["estado_lote"],"id": string,"numero": string,"origen": Database["public"]['Enums']["origen_lote"],"pedido_id": string | null,"producto_id": string,"terminado_en": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "cantidad_planificada": number,"cantidad_producida"?: number | null,"causa_diferencia"?: string | null,"creado_en"?: string,"creado_por": string,"diferencia"?: never,"estado"?: Database["public"]['Enums']["estado_lote"],"id"?: string,"numero"?: string,"origen": Database["public"]['Enums']["origen_lote"],"pedido_id"?: string | null,"producto_id": string,"terminado_en"?: string | null
                  }
                  Update: {
                    "cantidad_planificada"?: number,"cantidad_producida"?: number | null,"causa_diferencia"?: string | null,"creado_en"?: string,"creado_por"?: string,"diferencia"?: never,"estado"?: Database["public"]['Enums']["estado_lote"],"id"?: string,"numero"?: string,"origen"?: Database["public"]['Enums']["origen_lote"],"pedido_id"?: string | null,"producto_id"?: string,"terminado_en"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "lotes_creado_por_fkey"
      columns: ["creado_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lotes_pedido_id_fkey"
      columns: ["pedido_id"]
isOneToOne: false
      referencedRelation: "pedidos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lotes_producto_id_fkey"
      columns: ["producto_id"]
isOneToOne: false
      referencedRelation: "productos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "lotes_producto_id_fkey"
      columns: ["producto_id"]
isOneToOne: false
      referencedRelation: "v_stock_productos"
      referencedColumns: ["id"]
    }
                  ]
                },"materiales": {
                  Row: {
                    "activo": boolean,"codigo": string,"creado_en": string,"id": string,"nombre": string,"stock_actual": number,"stock_minimo": number,"unidad": string
                  }
                  ComputedFields: never
                  Insert: {
                    "activo"?: boolean,"codigo": string,"creado_en"?: string,"id"?: string,"nombre": string,"stock_actual"?: number,"stock_minimo"?: number,"unidad": string
                  }
                  Update: {
                    "activo"?: boolean,"codigo"?: string,"creado_en"?: string,"id"?: string,"nombre"?: string,"stock_actual"?: number,"stock_minimo"?: number,"unidad"?: string
                  }
                  Relationships: [
                    
                  ]
                },"mensajes_whatsapp": {
                  Row: {
                    "id": string,"pedido_id": string | null,"recibido_en": string,"telefono": string,"texto": string | null,"wa_message_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"pedido_id"?: string | null,"recibido_en"?: string,"telefono": string,"texto"?: string | null,"wa_message_id": string
                  }
                  Update: {
                    "id"?: string,"pedido_id"?: string | null,"recibido_en"?: string,"telefono"?: string,"texto"?: string | null,"wa_message_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "mensajes_whatsapp_pedido_id_fkey"
      columns: ["pedido_id"]
isOneToOne: false
      referencedRelation: "pedidos"
      referencedColumns: ["id"]
    }
                  ]
                },"mermas": {
                  Row: {
                    "cantidad": number,"causa": string,"creado_en": string,"creado_por": string,"id": string,"lote_id": string | null,"material_id": string | null,"producto_id": string | null,"tipo_item": Database["public"]['Enums']["tipo_item"]
                  }
                  ComputedFields: never
                  Insert: {
                    "cantidad": number,"causa": string,"creado_en"?: string,"creado_por": string,"id"?: string,"lote_id"?: string | null,"material_id"?: string | null,"producto_id"?: string | null,"tipo_item": Database["public"]['Enums']["tipo_item"]
                  }
                  Update: {
                    "cantidad"?: number,"causa"?: string,"creado_en"?: string,"creado_por"?: string,"id"?: string,"lote_id"?: string | null,"material_id"?: string | null,"producto_id"?: string | null,"tipo_item"?: Database["public"]['Enums']["tipo_item"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "mermas_creado_por_fkey"
      columns: ["creado_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "mermas_lote_id_fkey"
      columns: ["lote_id"]
isOneToOne: false
      referencedRelation: "lotes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "mermas_material_id_fkey"
      columns: ["material_id"]
isOneToOne: false
      referencedRelation: "materiales"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "mermas_producto_id_fkey"
      columns: ["producto_id"]
isOneToOne: false
      referencedRelation: "productos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "mermas_producto_id_fkey"
      columns: ["producto_id"]
isOneToOne: false
      referencedRelation: "v_stock_productos"
      referencedColumns: ["id"]
    }
                  ]
                },"metas_produccion": {
                  Row: {
                    "cantidad": number,"id": string,"periodo": Database["public"]['Enums']["periodo_meta"],"producto_id": string,"vigente_desde": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cantidad": number,"id"?: string,"periodo": Database["public"]['Enums']["periodo_meta"],"producto_id": string,"vigente_desde"?: string
                  }
                  Update: {
                    "cantidad"?: number,"id"?: string,"periodo"?: Database["public"]['Enums']["periodo_meta"],"producto_id"?: string,"vigente_desde"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "metas_produccion_producto_id_fkey"
      columns: ["producto_id"]
isOneToOne: false
      referencedRelation: "productos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "metas_produccion_producto_id_fkey"
      columns: ["producto_id"]
isOneToOne: false
      referencedRelation: "v_stock_productos"
      referencedColumns: ["id"]
    }
                  ]
                },"movimientos_inventario": {
                  Row: {
                    "cantidad": number,"creado_en": string,"creado_por": string,"id": string,"material_id": string | null,"motivo": string | null,"origen": Database["public"]['Enums']["origen_movimiento"],"origen_id": string | null,"producto_id": string | null,"stock_resultante": number,"tipo": Database["public"]['Enums']["tipo_movimiento"],"tipo_item": Database["public"]['Enums']["tipo_item"]
                  }
                  ComputedFields: never
                  Insert: {
                    "cantidad": number,"creado_en"?: string,"creado_por": string,"id"?: string,"material_id"?: string | null,"motivo"?: string | null,"origen": Database["public"]['Enums']["origen_movimiento"],"origen_id"?: string | null,"producto_id"?: string | null,"stock_resultante": number,"tipo": Database["public"]['Enums']["tipo_movimiento"],"tipo_item": Database["public"]['Enums']["tipo_item"]
                  }
                  Update: {
                    "cantidad"?: number,"creado_en"?: string,"creado_por"?: string,"id"?: string,"material_id"?: string | null,"motivo"?: string | null,"origen"?: Database["public"]['Enums']["origen_movimiento"],"origen_id"?: string | null,"producto_id"?: string | null,"stock_resultante"?: number,"tipo"?: Database["public"]['Enums']["tipo_movimiento"],"tipo_item"?: Database["public"]['Enums']["tipo_item"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "movimientos_inventario_creado_por_fkey"
      columns: ["creado_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "movimientos_inventario_material_id_fkey"
      columns: ["material_id"]
isOneToOne: false
      referencedRelation: "materiales"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "movimientos_inventario_producto_id_fkey"
      columns: ["producto_id"]
isOneToOne: false
      referencedRelation: "productos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "movimientos_inventario_producto_id_fkey"
      columns: ["producto_id"]
isOneToOne: false
      referencedRelation: "v_stock_productos"
      referencedColumns: ["id"]
    }
                  ]
                },"pagos": {
                  Row: {
                    "comprobante_numero": string,"creado_en": string,"creado_por": string,"id": string,"medio": Database["public"]['Enums']["medio_pago"],"monto": number,"pedido_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "comprobante_numero"?: string,"creado_en"?: string,"creado_por": string,"id"?: string,"medio": Database["public"]['Enums']["medio_pago"],"monto": number,"pedido_id": string
                  }
                  Update: {
                    "comprobante_numero"?: string,"creado_en"?: string,"creado_por"?: string,"id"?: string,"medio"?: Database["public"]['Enums']["medio_pago"],"monto"?: number,"pedido_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "pagos_creado_por_fkey"
      columns: ["creado_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "pagos_pedido_id_fkey"
      columns: ["pedido_id"]
isOneToOne: false
      referencedRelation: "pedidos"
      referencedColumns: ["id"]
    }
                  ]
                },"pedido_items": {
                  Row: {
                    "cantidad": number,"cantidad_entregada": number,"cantidad_reservada": number,"id": string,"pedido_id": string,"precio_unitario": number,"producto_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cantidad": number,"cantidad_entregada"?: number,"cantidad_reservada"?: number,"id"?: string,"pedido_id": string,"precio_unitario": number,"producto_id": string
                  }
                  Update: {
                    "cantidad"?: number,"cantidad_entregada"?: number,"cantidad_reservada"?: number,"id"?: string,"pedido_id"?: string,"precio_unitario"?: number,"producto_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "pedido_items_pedido_id_fkey"
      columns: ["pedido_id"]
isOneToOne: false
      referencedRelation: "pedidos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "pedido_items_producto_id_fkey"
      columns: ["producto_id"]
isOneToOne: false
      referencedRelation: "productos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "pedido_items_producto_id_fkey"
      columns: ["producto_id"]
isOneToOne: false
      referencedRelation: "v_stock_productos"
      referencedColumns: ["id"]
    }
                  ]
                },"pedidos": {
                  Row: {
                    "cliente_id": string | null,"codigo": string,"creado_en": string,"creado_por": string | null,"estado": Database["public"]['Enums']["estado_pedido"],"fecha_entrega": string | null,"id": string,"motivo_cancelacion": string | null,"origen": Database["public"]['Enums']["origen_pedido"],"saldo": number,"texto_original": string | null,"tipo_entrega": Database["public"]['Enums']["tipo_entrega"],"total": number
                  }
                  ComputedFields: never
                  Insert: {
                    "cliente_id"?: string | null,"codigo"?: string,"creado_en"?: string,"creado_por"?: string | null,"estado"?: Database["public"]['Enums']["estado_pedido"],"fecha_entrega"?: string | null,"id"?: string,"motivo_cancelacion"?: string | null,"origen": Database["public"]['Enums']["origen_pedido"],"saldo"?: number,"texto_original"?: string | null,"tipo_entrega"?: Database["public"]['Enums']["tipo_entrega"],"total"?: number
                  }
                  Update: {
                    "cliente_id"?: string | null,"codigo"?: string,"creado_en"?: string,"creado_por"?: string | null,"estado"?: Database["public"]['Enums']["estado_pedido"],"fecha_entrega"?: string | null,"id"?: string,"motivo_cancelacion"?: string | null,"origen"?: Database["public"]['Enums']["origen_pedido"],"saldo"?: number,"texto_original"?: string | null,"tipo_entrega"?: Database["public"]['Enums']["tipo_entrega"],"total"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "pedidos_cliente_id_fkey"
      columns: ["cliente_id"]
isOneToOne: false
      referencedRelation: "clientes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "pedidos_creado_por_fkey"
      columns: ["creado_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"perfiles": {
                  Row: {
                    "activo": boolean,"correo": string,"creado_en": string,"id": string,"nombre": string,"rol": Database["public"]['Enums']["rol_usuario"]
                  }
                  ComputedFields: never
                  Insert: {
                    "activo"?: boolean,"correo": string,"creado_en"?: string,"id": string,"nombre": string,"rol"?: Database["public"]['Enums']["rol_usuario"]
                  }
                  Update: {
                    "activo"?: boolean,"correo"?: string,"creado_en"?: string,"id"?: string,"nombre"?: string,"rol"?: Database["public"]['Enums']["rol_usuario"]
                  }
                  Relationships: [
                    
                  ]
                },"productos": {
                  Row: {
                    "activo": boolean,"categoria": string,"codigo": string,"creado_en": string,"es_impreso": boolean,"id": string,"lotes_desde_cambio_diseno": number,"nombre": string,"precio_venta": number,"stock_actual": number,"stock_reservado": number
                  }
                  ComputedFields: never
                  Insert: {
                    "activo"?: boolean,"categoria": string,"codigo": string,"creado_en"?: string,"es_impreso"?: boolean,"id"?: string,"lotes_desde_cambio_diseno"?: number,"nombre": string,"precio_venta": number,"stock_actual"?: number,"stock_reservado"?: number
                  }
                  Update: {
                    "activo"?: boolean,"categoria"?: string,"codigo"?: string,"creado_en"?: string,"es_impreso"?: boolean,"id"?: string,"lotes_desde_cambio_diseno"?: number,"nombre"?: string,"precio_venta"?: number,"stock_actual"?: number,"stock_reservado"?: number
                  }
                  Relationships: [
                    
                  ]
                },"proveedor_materiales": {
                  Row: {
                    "material_id": string,"proveedor_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "material_id": string,"proveedor_id": string
                  }
                  Update: {
                    "material_id"?: string,"proveedor_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "proveedor_materiales_material_id_fkey"
      columns: ["material_id"]
isOneToOne: false
      referencedRelation: "materiales"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "proveedor_materiales_proveedor_id_fkey"
      columns: ["proveedor_id"]
isOneToOne: false
      referencedRelation: "proveedores"
      referencedColumns: ["id"]
    }
                  ]
                },"proveedores": {
                  Row: {
                    "activo": boolean,"contacto_nombre": string | null,"correo": string | null,"id": string,"razon_social": string,"ruc": string | null,"telefono": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "activo"?: boolean,"contacto_nombre"?: string | null,"correo"?: string | null,"id"?: string,"razon_social": string,"ruc"?: string | null,"telefono"?: string | null
                  }
                  Update: {
                    "activo"?: boolean,"contacto_nombre"?: string | null,"correo"?: string | null,"id"?: string,"razon_social"?: string,"ruc"?: string | null,"telefono"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"recepcion_items": {
                  Row: {
                    "cantidad": number,"material_id": string,"recepcion_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cantidad": number,"material_id": string,"recepcion_id": string
                  }
                  Update: {
                    "cantidad"?: number,"material_id"?: string,"recepcion_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "recepcion_items_material_id_fkey"
      columns: ["material_id"]
isOneToOne: false
      referencedRelation: "materiales"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recepcion_items_recepcion_id_fkey"
      columns: ["recepcion_id"]
isOneToOne: false
      referencedRelation: "recepciones"
      referencedColumns: ["id"]
    }
                  ]
                },"recepciones": {
                  Row: {
                    "compra_id": string,"creado_en": string,"creado_por": string,"id": string,"observacion": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "compra_id": string,"creado_en"?: string,"creado_por": string,"id"?: string,"observacion"?: string | null
                  }
                  Update: {
                    "compra_id"?: string,"creado_en"?: string,"creado_por"?: string,"id"?: string,"observacion"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "recepciones_compra_id_fkey"
      columns: ["compra_id"]
isOneToOne: false
      referencedRelation: "compras"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recepciones_creado_por_fkey"
      columns: ["creado_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"recetas": {
                  Row: {
                    "cantidad_por_unidad": number,"material_id": string,"producto_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cantidad_por_unidad": number,"material_id": string,"producto_id": string
                  }
                  Update: {
                    "cantidad_por_unidad"?: number,"material_id"?: string,"producto_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "recetas_material_id_fkey"
      columns: ["material_id"]
isOneToOne: false
      referencedRelation: "materiales"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recetas_producto_id_fkey"
      columns: ["producto_id"]
isOneToOne: false
      referencedRelation: "productos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "recetas_producto_id_fkey"
      columns: ["producto_id"]
isOneToOne: false
      referencedRelation: "v_stock_productos"
      referencedColumns: ["id"]
    }
                  ]
                },"venta_items": {
                  Row: {
                    "cantidad": number,"precio_unitario": number,"producto_id": string,"venta_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cantidad": number,"precio_unitario": number,"producto_id": string,"venta_id": string
                  }
                  Update: {
                    "cantidad"?: number,"precio_unitario"?: number,"producto_id"?: string,"venta_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "venta_items_producto_id_fkey"
      columns: ["producto_id"]
isOneToOne: false
      referencedRelation: "productos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "venta_items_producto_id_fkey"
      columns: ["producto_id"]
isOneToOne: false
      referencedRelation: "v_stock_productos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "venta_items_venta_id_fkey"
      columns: ["venta_id"]
isOneToOne: false
      referencedRelation: "ventas"
      referencedColumns: ["id"]
    }
                  ]
                },"ventas": {
                  Row: {
                    "cliente_id": string | null,"fecha": string,"fuente": Database["public"]['Enums']["fuente_venta"],"id": string,"pedido_id": string | null,"total": number
                  }
                  ComputedFields: never
                  Insert: {
                    "cliente_id"?: string | null,"fecha": string,"fuente"?: Database["public"]['Enums']["fuente_venta"],"id"?: string,"pedido_id"?: string | null,"total": number
                  }
                  Update: {
                    "cliente_id"?: string | null,"fecha"?: string,"fuente"?: Database["public"]['Enums']["fuente_venta"],"id"?: string,"pedido_id"?: string | null,"total"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "ventas_cliente_id_fkey"
      columns: ["cliente_id"]
isOneToOne: false
      referencedRelation: "clientes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ventas_pedido_id_fkey"
      columns: ["pedido_id"]
isOneToOne: true
      referencedRelation: "pedidos"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            "v_stock_productos": {
                  Row: {
                    "activo": boolean,"categoria": string,"codigo": string,"creado_en": string,"es_impreso": boolean,"id": string,"lotes_desde_cambio_diseno": number,"nombre": string,"precio_venta": number,"stock_actual": number,"stock_disponible": number | null,"stock_reservado": number
                  }
                  ComputedFields: never
                  Insert: {
                           "activo"?: boolean | null,"categoria"?: string | null,"codigo"?: string | null,"creado_en"?: string | null,"es_impreso"?: boolean | null,"id"?: string | null,"lotes_desde_cambio_diseno"?: number | null,"nombre"?: string | null,"precio_venta"?: number | null,"stock_actual"?: number | null,"stock_disponible"?: never,"stock_reservado"?: number | null
                         }
                        Update: {
                           "activo"?: boolean | null,"categoria"?: string | null,"codigo"?: string | null,"creado_en"?: string | null,"es_impreso"?: boolean | null,"id"?: string | null,"lotes_desde_cambio_diseno"?: number | null,"nombre"?: string | null,"precio_venta"?: number | null,"stock_actual"?: number | null,"stock_disponible"?: never,"stock_reservado"?: number | null
                         }
                        Relationships: [
                    
                  ]
                }
          }
          Functions: {
            "es_activo":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"es_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"version_db":
{ Args: Record<PropertyKey, never>; Returns: string
                           }
          }
          Enums: {
            "destino_devolucion": "REINGRESO"|"MERMA","estado_comanda": "PENDIENTE"|"REQUIERE_PRODUCCION"|"EN_ALISTAMIENTO"|"LISTA"|"ENTREGADA"|"CANCELADA","estado_compra": "PENDIENTE"|"PARCIAL"|"RECIBIDA","estado_lote": "EN_PROCESO"|"TERMINADO","estado_pedido": "BORRADOR"|"CONFIRMADO"|"ENTREGADO"|"CANCELADO","fuente_venta": "SISTEMA"|"HISTORICO","medio_pago": "EFECTIVO"|"YAPE"|"PLIN"|"TRANSFERENCIA","origen_lote": "PEDIDO"|"STOCK","origen_movimiento": "COMPRA"|"CONSUMO"|"PRODUCCION"|"MERMA"|"ENTREGA"|"DEVOLUCION"|"AJUSTE","origen_pedido": "WHATSAPP"|"MANUAL","periodo_meta": "DIARIA"|"SEMANAL"|"MENSUAL","rol_usuario": "ADMINISTRADOR"|"TRABAJADOR","tipo_alerta": "STOCK_MINIMO"|"RENOVACION_DISENO","tipo_cliente": "MAYORISTA"|"MINORISTA","tipo_entrega": "INMEDIATA"|"PROGRAMADA","tipo_item": "MATERIAL"|"PRODUCTO","tipo_movimiento": "ENTRADA"|"SALIDA"|"AJUSTE"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            "destino_devolucion": ["REINGRESO", "MERMA"],"estado_comanda": ["PENDIENTE", "REQUIERE_PRODUCCION", "EN_ALISTAMIENTO", "LISTA", "ENTREGADA", "CANCELADA"],"estado_compra": ["PENDIENTE", "PARCIAL", "RECIBIDA"],"estado_lote": ["EN_PROCESO", "TERMINADO"],"estado_pedido": ["BORRADOR", "CONFIRMADO", "ENTREGADO", "CANCELADO"],"fuente_venta": ["SISTEMA", "HISTORICO"],"medio_pago": ["EFECTIVO", "YAPE", "PLIN", "TRANSFERENCIA"],"origen_lote": ["PEDIDO", "STOCK"],"origen_movimiento": ["COMPRA", "CONSUMO", "PRODUCCION", "MERMA", "ENTREGA", "DEVOLUCION", "AJUSTE"],"origen_pedido": ["WHATSAPP", "MANUAL"],"periodo_meta": ["DIARIA", "SEMANAL", "MENSUAL"],"rol_usuario": ["ADMINISTRADOR", "TRABAJADOR"],"tipo_alerta": ["STOCK_MINIMO", "RENOVACION_DISENO"],"tipo_cliente": ["MAYORISTA", "MINORISTA"],"tipo_entrega": ["INMEDIATA", "PROGRAMADA"],"tipo_item": ["MATERIAL", "PRODUCTO"],"tipo_movimiento": ["ENTRADA", "SALIDA", "AJUSTE"]
          }
        }
} as const
