const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'config.env') });
const azureAuth = require('./services/azureAuth');

class DataverseSchemaExporter {
  constructor() {
    this.dataverseUrl = process.env.AZURE_DATAVERSE_URL;
    this.outputFile = path.join(__dirname, 'dataverse-schema.xml');
  }

  // Función para crear el XML del esquema
  createSchemaXML(tables) {
    const xmlHeader = '<?xml version="1.0" encoding="UTF-8"?>';
    const xmlRoot = '<DataverseSchema>';
    const xmlFooter = '</DataverseSchema>';
    
    let xmlContent = xmlHeader + '\n' + xmlRoot + '\n';
    
    // Agregar información del entorno
    xmlContent += `  <Environment>
    <URL>${this.dataverseUrl}</URL>
    <ExportDate>${new Date().toISOString()}</ExportDate>
    <TotalTables>${tables.length}</TotalTables>
  </Environment>\n\n`;
    
    // Agregar cada tabla
    tables.forEach(table => {
      xmlContent += `  <Table>
    <LogicalName>${table.logicalName || 'N/A'}</LogicalName>
    <DisplayName>${table.displayName || 'N/A'}</DisplayName>
    <Description>${table.description || 'N/A'}</Description>
    <PrimaryKey>${table.primaryKey || 'N/A'}</PrimaryKey>
    <IsCustomEntity>${table.isCustomEntity || false}</IsCustomEntity>
    <IsActivity>${table.isActivity || false}</IsCustomEntity>
    <IsIntersect>${table.isIntersect || false}</IsCustomEntity>
    <CanCreate>${table.canCreate || false}</CanCreate>
    <CanRead>${table.canRead || false}</CanRead>
    <CanUpdate>${table.canUpdate || false}</CanUpdate>
    <CanDelete>${table.canDelete || false}</CanDelete>
    <Columns>\n`;
      
      // Agregar columnas de la tabla
      if (table.columns && table.columns.length > 0) {
        table.columns.forEach(column => {
          xmlContent += `      <Column>
        <LogicalName>${column.logicalName || 'N/A'}</LogicalName>
        <DisplayName>${column.displayName || 'N/A'}</DisplayName>
        <Description>${column.description || 'N/A'}</Description>
        <DataType>${column.dataType || 'N/A'}</DataType>
        <RequiredLevel>${column.requiredLevel || 'N/A'}</RequiredLevel>
        <IsPrimaryKey>${column.isPrimaryKey || false}</IsPrimaryKey>
        <IsCustomField>${column.isCustomField || false}</IsCustomField>
        <MaxLength>${column.maxLength || 'N/A'}</MaxLength>
        <Precision>${column.precision || 'N/A'}</Precision>
        <DefaultValue>${column.defaultValue || 'N/A'}</DefaultValue>
        <OptionSetValues>${column.optionSetValues || 'N/A'}</OptionSetValues>
      </Column>\n`;
        });
      }
      
      xmlContent += `    </Columns>
  </Table>\n\n`;
    });
    
    xmlContent += xmlFooter;
    return xmlContent;
  }

  // Obtener todas las tablas de Dataverse
  async getAllTables() {
    try {
      console.log('🔍 Obteniendo lista de tablas de Dataverse...');
      
      // Obtener la lista de tablas usando la API de metadatos
      const response = await azureAuth.makeDataverseRequest(
        'GET', 
        'EntityDefinitions?$select=LogicalName,DisplayName,Description,PrimaryKeyAttribute,IsCustomEntity,IsActivity,IsIntersect,CanCreate,CanRead,CanUpdate,CanDelete&$expand=Attributes($select=LogicalName,DisplayName,Description,AttributeType,RequiredLevel,IsPrimaryId,IsCustomAttribute,MaxLength,Precision,DefaultValue,OptionSet)'
      );
      
      if (!response.value) {
        throw new Error('No se pudo obtener la lista de tablas');
      }
      
      console.log(`✅ Se encontraron ${response.value.length} tablas`);
      
      // Procesar cada tabla para obtener sus columnas
      const tables = [];
      for (const entity of response.value) {
        console.log(`📋 Procesando tabla: ${entity.DisplayName?.UserLocalizedLabel?.[0]?.Label || entity.LogicalName}`);
        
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
              maxLength: attr.MaxLength,
              precision: attr.Precision,
              defaultValue: attr.DefaultValue,
              optionSetValues: attr.OptionSet ? 'Available' : 'N/A'
            };
            
            table.columns.push(column);
          });
        }
        
        tables.push(table);
      }
      
      return tables;
      
    } catch (error) {
      console.error('❌ Error obteniendo tablas:', error.message);
      throw error;
    }
  }

  // Obtener esquema completo y exportar a XML
  async exportSchemaToXML() {
    try {
      console.log('🚀 Iniciando exportación del esquema de Dataverse...');
      
      // Probar conexión primero
      console.log('🔍 Probando conexión a Dataverse...');
      const connectionTest = await azureAuth.testConnection();
      
      if (!connectionTest.success) {
        throw new Error(`Falló la conexión a Dataverse: ${connectionTest.error}`);
      }
      
      console.log('✅ Conexión exitosa a Dataverse');
      console.log(`📊 Usuario ID: ${connectionTest.userId}`);
      console.log(`📊 Organización ID: ${connectionTest.organizationId}`);
      
      // Obtener todas las tablas
      const tables = await this.getAllTables();
      
      // Crear XML
      console.log('📝 Generando archivo XML...');
      const xmlContent = this.createSchemaXML(tables);
      
      // Guardar archivo
      fs.writeFileSync(this.outputFile, xmlContent, 'utf8');
      
      console.log(`✅ Esquema exportado exitosamente a: ${this.outputFile}`);
      console.log(`📊 Total de tablas: ${tables.length}`);
      
      // Mostrar resumen
      let totalColumns = 0;
      tables.forEach(table => {
        totalColumns += table.columns.length;
      });
      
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

  // Función para obtener solo las tablas principales (sin expandir columnas)
  async getTablesList() {
    try {
      console.log('🔍 Obteniendo lista básica de tablas...');
      
      const response = await azureAuth.makeDataverseRequest(
        'GET', 
        'EntityDefinitions?$select=LogicalName,DisplayName,Description,IsCustomEntity,IsActivity,IsIntersect&$top=50'
      );
      
      if (!response.value) {
        throw new Error('No se pudo obtener la lista de tablas');
      }
      
      return response.value.map(entity => ({
        logicalName: entity.LogicalName,
        displayName: entity.DisplayName?.UserLocalizedLabel?.[0]?.Label || entity.LogicalName,
        description: entity.Description?.UserLocalizedLabel?.[0]?.Label || '',
        isCustomEntity: entity.IsCustomEntity,
        isActivity: entity.IsActivity,
        isIntersect: entity.IsIntersect
      }));
      
    } catch (error) {
      console.error('❌ Error obteniendo lista de tablas:', error.message);
      throw error;
    }
  }
}

// Función principal para ejecutar la exportación
async function main() {
  try {
    const exporter = new DataverseSchemaExporter();
    
    console.log('🌐 Conectando a Azure Dataverse...');
    console.log(`📋 URL: ${process.env.AZURE_DATAVERSE_URL}`);
    console.log(`🔑 Tenant ID: ${process.env.AZURE_TENANT_ID}`);
    console.log(`🆔 Client ID: ${process.env.AZURE_CLIENT_ID}`);
    
    const result = await exporter.exportSchemaToXML();
    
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

module.exports = DataverseSchemaExporter;
