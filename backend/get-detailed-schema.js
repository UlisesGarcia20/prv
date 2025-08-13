const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'config.env') });
const azureAuth = require('./services/azureAuth');

class DetailedDataverseSchemaExporter {
  constructor() {
    this.dataverseUrl = process.env.AZURE_DATAVERSE_URL;
    this.outputFile = path.join(__dirname, 'dataverse-detailed-schema.xml');
  }

  // Crear XML detallado del esquema
  createDetailedXML(schemaData) {
    const xmlHeader = '<?xml version="1.0" encoding="UTF-8"?>';
    const xmlRoot = '<DataverseDetailedSchema>';
    const xmlFooter = '</DataverseDetailedSchema>';
    
    let xmlContent = xmlHeader + '\n' + xmlRoot + '\n';
    
    // Información del entorno
    xmlContent += `  <Environment>
    <URL>${this.dataverseUrl}</URL>
    <ExportDate>${new Date().toISOString()}</ExportDate>
    <TotalTables>${schemaData.tables.length}</TotalTables>
    <TotalColumns>${schemaData.totalColumns}</TotalColumns>
  </Environment>\n\n`;
    
    // Cada tabla con sus columnas detalladas
    schemaData.tables.forEach(table => {
      xmlContent += `  <Table>
    <LogicalName>${this.escapeXML(table.logicalName)}</LogicalName>
    <DisplayName>${this.escapeXML(table.displayName)}</DisplayName>
    <Description>${this.escapeXML(table.description)}</Description>
    <PrimaryKey>${this.escapeXML(table.primaryKey)}</PrimaryKey>
    <IsCustomEntity>${table.isCustomEntity}</IsCustomEntity>
    <IsActivity>${table.isActivity}</IsActivity>
    <IsIntersect>${table.isIntersect}</IsIntersect>
    <CanCreate>${table.canCreate}</CanCreate>
    <CanRead>${table.canRead}</CanRead>
    <CanUpdate>${table.canUpdate}</CanUpdate>
    <CanDelete>${table.canDelete}</CanDelete>
    <Columns>\n`;
      
      // Columnas detalladas
      if (table.columns && table.columns.length > 0) {
        table.columns.forEach(column => {
          xmlContent += `      <Column>
        <LogicalName>${this.escapeXML(column.logicalName)}</LogicalName>
        <DisplayName>${this.escapeXML(column.displayName)}</LogicalName>
        <Description>${this.escapeXML(column.description)}</Description>
        <DataType>${this.escapeXML(column.dataType)}</DataType>
        <RequiredLevel>${this.escapeXML(column.requiredLevel)}</RequiredLevel>
        <IsPrimaryKey>${column.isPrimaryKey}</IsPrimaryKey>
        <IsCustomField>${column.isCustomField}</IsCustomField>
        <MaxLength>${column.maxLength || 'N/A'}</MaxLength>
        <Precision>${column.precision || 'N/A'}</Precision>
        <DefaultValue>${this.escapeXML(column.defaultValue || 'N/A')}</DefaultValue>
        <OptionSetValues>${this.escapeXML(column.optionSetValues || 'N/A')}</OptionSetValues>
        <IsValidForRead>${column.isValidForRead !== undefined ? column.isValidForRead : 'N/A'}</IsValidForRead>
        <IsValidForCreate>${column.isValidForCreate !== undefined ? column.isValidForCreate : 'N/A'}</IsValidForCreate>
        <IsValidForUpdate>${column.isValidForUpdate !== undefined ? column.isValidForUpdate : 'N/A'}</IsValidForUpdate>
      </Column>\n`;
        });
      }
      
      xmlContent += `    </Columns>
  </Table>\n\n`;
    });
    
    xmlContent += xmlFooter;
    return xmlContent;
  }

  // Escapar caracteres especiales en XML
  escapeXML(text) {
    if (!text) return '';
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  // Obtener esquema detallado usando múltiples llamadas a la API
  async getDetailedSchema() {
    try {
      console.log('🔍 Obteniendo esquema detallado de Dataverse...');
      
      // Primero obtener la lista básica de tablas
      const tablesResponse = await azureAuth.makeDataverseRequest(
        'GET', 
        'EntityDefinitions?$select=LogicalName,DisplayName,Description,PrimaryKeyAttribute,IsCustomEntity,IsActivity,IsIntersect,CanCreate,CanRead,CanUpdate,CanDelete&$orderby=LogicalName'
      );
      
      if (!tablesResponse.value) {
        throw new Error('No se pudo obtener la lista de tablas');
      }
      
      console.log(`✅ Se encontraron ${tablesResponse.value.length} tablas`);
      
      const tables = [];
      let totalColumns = 0;
      
      // Procesar cada tabla individualmente para obtener columnas detalladas
      for (let i = 0; i < tablesResponse.value.length; i++) {
        const entity = tablesResponse.value[i];
        const tableName = entity.DisplayName?.UserLocalizedLabel?.[0]?.Label || entity.LogicalName;
        
        console.log(`📋 Procesando tabla ${i + 1}/${tablesResponse.value.length}: ${tableName}`);
        
        try {
          // Obtener columnas detalladas para esta tabla
          const columnsResponse = await azureAuth.makeDataverseRequest(
            'GET',
            `EntityDefinitions(LogicalName='${entity.LogicalName}')/Attributes?$select=LogicalName,DisplayName,Description,AttributeType,RequiredLevel,IsPrimaryId,IsCustomAttribute,MaxLength,Precision,DefaultValue,IsValidForRead,IsValidForCreate,IsValidForUpdate&$expand=DisplayName,Description`
          );
          
          const table = {
            logicalName: entity.LogicalName,
            displayName: tableName,
            description: entity.Description?.UserLocalizedLabel?.[0]?.Label || '',
            primaryKey: entity.PrimaryKeyAttribute,
            isCustomEntity: entity.IsCustomEntity,
            isActivity: entity.IsActivity,
            isIntersect: entity.IsIntersect,
            canCreate: entity.CanCreate,
            canRead: entity.CanRead,
            canUpdate: entity.CanUpdate,
            canDelete: entity.CanDelete,
            columns: []
          };
          
          // Procesar columnas
          if (columnsResponse.value && columnsResponse.value.length > 0) {
            columnsResponse.value.forEach(attr => {
              const column = {
                logicalName: attr.LogicalName,
                displayName: attr.DisplayName?.UserLocalizedLabel?.[0]?.Label || attr.LogicalName,
                description: attr.Description?.UserLocalizedLabel?.[0]?.Label || '',
                dataType: attr.AttributeType,
                requiredLevel: attr.RequiredLevel,
                isPrimaryKey: attr.IsPrimaryId,
                isCustomField: attr.IsCustomAttribute,
                maxLength: attr.MaxLength,
                precision: attr.Precision,
                defaultValue: attr.DefaultValue,
                optionSetValues: 'N/A', // Se puede expandir más adelante si es necesario
                isValidForRead: attr.IsValidForRead,
                isValidForCreate: attr.IsValidForCreate,
                isValidForUpdate: attr.IsValidForUpdate
              };
              
              table.columns.push(column);
            });
            
            totalColumns += table.columns.length;
          }
          
          tables.push(table);
          
          // Pequeña pausa para no sobrecargar la API
          await new Promise(resolve => setTimeout(resolve, 100));
          
        } catch (error) {
          console.warn(`⚠️ Error procesando tabla ${tableName}:`, error.message);
          // Continuar con la siguiente tabla
          tables.push({
            logicalName: entity.LogicalName,
            displayName: tableName,
            description: 'Error al procesar',
            primaryKey: entity.PrimaryKeyAttribute,
            isCustomEntity: entity.IsCustomEntity,
            isActivity: entity.IsActivity,
            isIntersect: entity.IsIntersect,
            canCreate: entity.CanCreate,
            canRead: entity.CanRead,
            canUpdate: entity.CanUpdate,
            canDelete: entity.CanDelete,
            columns: []
          });
        }
      }
      
      return {
        tables: tables,
        totalColumns: totalColumns
      };
      
    } catch (error) {
      console.error('❌ Error obteniendo esquema detallado:', error.message);
      throw error;
    }
  }

  // Exportar esquema a XML
  async exportToXML() {
    try {
      console.log('🚀 Iniciando exportación detallada del esquema...');
      
      // Probar conexión
      const connectionTest = await azureAuth.testConnection();
      if (!connectionTest.success) {
        throw new Error(`Falló la conexión: ${connectionTest.error}`);
      }
      
      console.log('✅ Conexión exitosa a Dataverse');
      
      // Obtener esquema detallado
      const schemaData = await this.getDetailedSchema();
      
      // Generar XML
      console.log('📝 Generando archivo XML detallado...');
      const xmlContent = this.createDetailedXML(schemaData);
      
      // Guardar archivo
      fs.writeFileSync(this.outputFile, xmlContent, 'utf8');
      
      console.log(`✅ Esquema detallado exportado a: ${this.outputFile}`);
      console.log(`📊 Total de tablas: ${schemaData.tables.length}`);
      console.log(`📊 Total de columnas: ${schemaData.totalColumns}`);
      
      return {
        success: true,
        outputFile: this.outputFile,
        totalTables: schemaData.tables.length,
        totalColumns: schemaData.totalColumns
      };
      
    } catch (error) {
      console.error('❌ Error durante la exportación:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

// Función principal
async function main() {
  try {
    const exporter = new DetailedDataverseSchemaExporter();
    
    console.log('🌐 Exportando esquema detallado de Azure Dataverse...');
    console.log(`📋 URL: ${process.env.AZURE_DATAVERSE_URL}`);
    
    const result = await exporter.exportToXML();
    
    if (result.success) {
      console.log('\n🎉 Exportación detallada completada!');
      console.log(`📁 Archivo: ${result.outputFile}`);
      console.log(`📊 Tablas: ${result.totalTables}`);
      console.log(`📊 Columnas: ${result.totalColumns}`);
    } else {
      console.error('\n❌ Exportación falló:', result.error);
      process.exit(1);
    }
    
  } catch (error) {
    console.error('❌ Error en ejecución:', error.message);
    process.exit(1);
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  main();
}

module.exports = DetailedDataverseSchemaExporter;
