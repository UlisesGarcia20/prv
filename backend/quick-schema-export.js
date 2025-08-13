const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'config.env') });
const azureAuth = require('./services/azureAuth');

class QuickSchemaExporter {
  constructor() {
    this.dataverseUrl = process.env.AZURE_DATAVERSE_URL;
    this.outputFile = path.join(__dirname, 'dataverse-schema.xml');
  }

  // Crear XML del esquema
  createSchemaXML(tables) {
    const xmlHeader = '<?xml version="1.0" encoding="UTF-8"?>';
    const xmlRoot = '<DataverseSchema>';
    const xmlFooter = '</DataverseSchema>';
    
    let xmlContent = xmlHeader + '\n' + xmlRoot + '\n';
    
    // Información del entorno
    xmlContent += `  <Environment>
    <URL>${this.dataverseUrl}</URL>
    <ExportDate>${new Date().toISOString()}</ExportDate>
    <TotalTables>${tables.length}</TotalTables>
  </Environment>\n\n`;
    
    // Cada tabla
    tables.forEach(table => {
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
      
      // Columnas de la tabla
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

  // Obtener esquema usando una sola llamada expandida
  async getSchema() {
    try {
      console.log('🔍 Obteniendo esquema de Dataverse...');
      
      // Obtener tablas y columnas en una sola llamada - solo propiedades válidas
      const response = await azureAuth.makeDataverseRequest(
        'GET', 
        'EntityDefinitions?$select=LogicalName,DisplayName,Description,PrimaryKeyAttribute,IsCustomEntity,IsActivity,IsIntersect,CanCreate,CanRead,CanUpdate,CanDelete&$expand=Attributes($select=LogicalName,DisplayName,Description,AttributeType,RequiredLevel,IsPrimaryId,IsCustomAttribute)'
      );
      
      if (!response.value) {
        throw new Error('No se pudo obtener el esquema');
      }
      
      console.log(`✅ Se encontraron ${response.value.length} tablas`);
      
      const tables = [];
      
      response.value.forEach(entity => {
        const table = {
          logicalName: entity.LogicalName,
          displayName: entity.DisplayName?.UserLocalizedLabel?.[0]?.Label || entity.LogicalName,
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
        
        // Procesar columnas si están disponibles
        if (entity.Attributes && entity.Attributes.length > 0) {
          entity.Attributes.forEach(attr => {
            const column = {
              logicalName: attr.LogicalName,
              displayName: attr.DisplayName?.UserLocalizedLabel?.[0]?.Label || attr.LogicalName,
              description: attr.Description?.UserLocalizedLabel?.[0]?.Label || '',
              dataType: attr.AttributeType,
              requiredLevel: attr.RequiredLevel,
              isPrimaryKey: attr.IsPrimaryId,
              isCustomField: attr.IsCustomAttribute,
              maxLength: 'N/A', // No disponible en esta versión de la API
              precision: 'N/A', // No disponible en esta versión de la API
              defaultValue: 'N/A' // No disponible en esta versión de la API
            };
            
            table.columns.push(column);
          });
        }
        
        tables.push(table);
      });
      
      return tables;
      
    } catch (error) {
      console.error('❌ Error obteniendo esquema:', error.message);
      throw error;
    }
  }

  // Exportar esquema a XML
  async exportToXML() {
    try {
      console.log('🚀 Iniciando exportación rápida del esquema...');
      
      // Probar conexión
      const connectionTest = await azureAuth.testConnection();
      if (!connectionTest.success) {
        throw new Error(`Falló la conexión: ${connectionTest.error}`);
      }
      
      console.log('✅ Conexión exitosa a Dataverse');
      console.log(`📊 Usuario ID: ${connectionTest.userId}`);
      console.log(`📊 Organización ID: ${connectionTest.organizationId}`);
      
      // Obtener esquema
      const tables = await this.getSchema();
      
      // Generar XML
      console.log('📝 Generando archivo XML...');
      const xmlContent = this.createSchemaXML(tables);
      
      // Guardar archivo
      fs.writeFileSync(this.outputFile, xmlContent, 'utf8');
      
      // Calcular total de columnas
      let totalColumns = 0;
      tables.forEach(table => {
        totalColumns += table.columns.length;
      });
      
      console.log(`✅ Esquema exportado a: ${this.outputFile}`);
      console.log(`📊 Total de tablas: ${tables.length}`);
      console.log(`📊 Total de columnas: ${totalColumns}`);
      
      return {
        success: true,
        outputFile: this.outputFile,
        totalTables: tables.length,
        totalColumns: totalColumns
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
    const exporter = new QuickSchemaExporter();
    
    console.log('🌐 Exportando esquema de Azure Dataverse...');
    console.log(`📋 URL: ${process.env.AZURE_DATAVERSE_URL}`);
    console.log(`🔑 Tenant ID: ${process.env.AZURE_TENANT_ID}`);
    console.log(`🆔 Client ID: ${process.env.AZURE_CLIENT_ID}`);
    
    const result = await exporter.exportToXML();
    
    if (result.success) {
      console.log('\n🎉 Exportación completada exitosamente!');
      console.log(`📁 Archivo generado: ${result.outputFile}`);
      console.log(`📊 Tablas procesadas: ${result.totalTables}`);
      console.log(`📊 Columnas totales: ${result.totalColumns}`);
    } else {
      console.error('\n❌ La exportación falló:', result.error);
      process.exit(1);
    }
    
  } catch (error) {
    console.error('❌ Error en la ejecución principal:', error.message);
    process.exit(1);
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  main();
}

module.exports = QuickSchemaExporter;
