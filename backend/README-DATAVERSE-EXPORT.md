# Exportación de Esquema de Azure Dataverse

Este conjunto de scripts permite exportar el esquema completo de tablas y columnas de Azure Dataverse a archivos XML.

## Archivos Incluidos

### 1. `test-dataverse-connection.js`
Script de prueba para verificar la conexión a Dataverse antes de ejecutar la exportación.

### 2. `quick-schema-export.js` ⭐ **RECOMENDADO**
Script rápido que exporta el esquema básico usando una sola llamada a la API.

### 3. `get-detailed-schema.js`
Script detallado que obtiene información más profunda de cada tabla (más lento pero más completo).

### 4. `get-dataverse-schema.js`
Script original con funcionalidad completa.

## Requisitos Previos

1. **Credenciales configuradas** en `config.env`:
   - `AZURE_TENANT_ID`
   - `AZURE_CLIENT_ID` 
   - `AZURE_CLIENT_SECRET`
   - `AZURE_DATAVERSE_URL`
   - `AZURE_SCOPE`

2. **Dependencias instaladas**:
   ```bash
   npm install
   ```

## Uso

### Paso 1: Probar Conexión
```bash
node test-dataverse-connection.js
```

### Paso 2: Exportar Esquema (Recomendado)
```bash
node quick-schema-export.js
```

### Paso 3: Exportación Detallada (Opcional)
```bash
node get-detailed-schema.js
```

## Archivos de Salida

- **`dataverse-schema.xml`** - Esquema básico (generado por quick-schema-export.js)
- **`dataverse-detailed-schema.xml`** - Esquema detallado (generado por get-detailed-schema.js)

## Estructura del XML

```xml
<?xml version="1.0" encoding="UTF-8"?>
<DataverseSchema>
  <Environment>
    <URL>https://orgd21ff802.crm.dynamics.com</URL>
    <ExportDate>2025-01-26T...</ExportDate>
    <TotalTables>150</TotalTables>
  </Environment>
  
  <Table>
    <LogicalName>account</LogicalName>
    <DisplayName>Account</DisplayName>
    <Description>Business that represents a customer or potential customer</Description>
    <PrimaryKey>accountid</PrimaryKey>
    <IsCustomEntity>false</IsCustomEntity>
    <Columns>
      <Column>
        <LogicalName>accountid</LogicalName>
        <DisplayName>Account</DisplayName>
        <DataType>Lookup</DataType>
        <IsPrimaryKey>true</IsPrimaryKey>
        <!-- ... más propiedades ... -->
      </Column>
    </Columns>
  </Table>
</DataverseSchema>
```

## Información Incluida

### Para cada Tabla:
- Nombre lógico y de visualización
- Descripción
- Clave primaria
- Tipo de entidad (personalizada, actividad, intersección)
- Permisos (crear, leer, actualizar, eliminar)

### Para cada Columna:
- Nombre lógico y de visualización
- Descripción
- Tipo de datos
- Nivel de requerimiento
- Si es clave primaria
- Si es campo personalizado
- Longitud máxima y precisión
- Valor por defecto

## Solución de Problemas

### Error de Conexión
1. Verificar credenciales en `config.env`
2. Verificar que la aplicación tenga permisos en Azure AD
3. Verificar que el scope sea correcto

### Error de Permisos
1. Verificar que la aplicación tenga permisos de lectura en Dataverse
2. Verificar que el usuario tenga acceso a la organización

### Error de Timeout
1. Verificar conectividad de red
2. Verificar estado del servicio Dataverse
3. Intentar con el script detallado que tiene pausas entre llamadas

## Notas Importantes

- **Quick Schema Export** es más rápido pero puede no incluir todos los detalles
- **Detailed Schema Export** es más completo pero toma más tiempo
- Los scripts incluyen manejo de errores y reintentos automáticos
- Se recomienda ejecutar primero la prueba de conexión

## Personalización

Puedes modificar los scripts para:
- Cambiar el formato de salida
- Agregar más campos
- Filtrar tablas específicas
- Cambiar el formato de fecha
- Agregar validaciones adicionales
