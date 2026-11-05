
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
            "estado_compra": "PENDIENTE"|"PARCIAL"|"RECIBIDA","estado_lote": "EN_PROCESO"|"TERMINADO","origen_lote": "PEDIDO"|"STOCK","origen_movimiento": "COMPRA"|"CONSUMO"|"PRODUCCION"|"MERMA"|"ENTREGA"|"DEVOLUCION"|"AJUSTE","periodo_meta": "DIARIA"|"SEMANAL"|"MENSUAL","rol_usuario": "ADMINISTRADOR"|"TRABAJADOR","tipo_alerta": "STOCK_MINIMO"|"RENOVACION_DISENO","tipo_item": "MATERIAL"|"PRODUCTO","tipo_movimiento": "ENTRADA"|"SALIDA"|"AJUSTE"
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
            "estado_compra": ["PENDIENTE", "PARCIAL", "RECIBIDA"],"estado_lote": ["EN_PROCESO", "TERMINADO"],"origen_lote": ["PEDIDO", "STOCK"],"origen_movimiento": ["COMPRA", "CONSUMO", "PRODUCCION", "MERMA", "ENTREGA", "DEVOLUCION", "AJUSTE"],"periodo_meta": ["DIARIA", "SEMANAL", "MENSUAL"],"rol_usuario": ["ADMINISTRADOR", "TRABAJADOR"],"tipo_alerta": ["STOCK_MINIMO", "RENOVACION_DISENO"],"tipo_item": ["MATERIAL", "PRODUCTO"],"tipo_movimiento": ["ENTRADA", "SALIDA", "AJUSTE"]
          }
        }
} as const
