const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'config.env') });
const azureAuth = require('./services/azureAuth');

class SpecificTablesExporter {
  constructor() {
    this.dataverseUrl = process.env.AZURE_DATAVERSE_URL;
    this.outputFile = path.join(__dirname, 'dataverse-specific-tables.xml');
    
    // Lista específica de las 18 tablas mostradas en la imagen
    this.targetTables = [
      'Case',
      'Case Management', 
      'Contact',
      'Customer Approval',
      'Designee',
      'Document Type',
      'Email',
      'Expired Process',
      'FAQ',
      'KnowledgeBase',
      'New Process',
      'Note',
      'Organization',
      'Prompt',
      'Register Process',
      'Submission',
      'Task',
      'User'
    ];
  }

  // Crear XML del esquema específico
  createSpecificTablesXML(tables) {
    const xmlHeader = '<?xml version="1.0" encoding="UTF-8"?>';
    const xmlRoot = '<DataverseSpecificTables>';
    const xmlFooter = '</DataverseSpecificTables>';
    
    let xmlContent = xmlHeader + '\n' + xmlRoot + '\n';
    
    // Información del entorno
    xmlContent += `  <Environment>
    <URL>${this.dataverseUrl}</URL>
    <ExportDate>${new Date().toISOString()}</ExportDate>
    <TotalTables>${tables.length}</TotalTables>
    <TablesRequested>${this.targetTables.length}</TablesRequested>
    <Note>Exportación específica de las 18 tablas del sistema</Note>
  </Environment>\n\n`;
    
    // Cada tabla específica
    tables.forEach(table => {
      xmlContent += `  <Table>
    <LogicalName>${this.escapeXML(table.logicalName)}</LogicalName>
    <DisplayName>${this.escapeXML(table.displayName)}</LogicalName>
    <Description>${this.escapeXML(table.description)}</Description>
    <IsCustomEntity>${table.isCustomEntity}</IsCustomEntity>
    <IsActivity>${table.isActivity}</IsCustomEntity>
    <IsIntersect>${table.isIntersect}</IsCustomEntity>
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
    if (text === null || text === undefined) return '';
    if (typeof text !== 'string') {
      text = String(text);
    }
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  // Obtener esquema solo de las tablas específicas
  async getSpecificTablesSchema() {
    try {
      console.log('🔍 Obteniendo esquema de las 18 tablas específicas...');
      
      // Obtener todas las tablas primero
      const response = await azureAuth.makeDataverseRequest(
        'GET', 
        'EntityDefinitions?$select=LogicalName,DisplayName,Description,IsCustomEntity,IsActivity,IsIntersect&$expand=Attributes($select=LogicalName,DisplayName,Description,AttributeType,RequiredLevel,IsPrimaryId,IsCustomAttribute)'
      );
      
      if (!response.value) {
        throw new Error('No se pudo obtener el esquema');
      }
      
      console.log(`✅ Se encontraron ${response.value.length} tablas totales en Dataverse`);
      
      const specificTables = [];
      
      // Filtrar solo las tablas que coincidan con nuestros nombres objetivo
      response.value.forEach(entity => {
        const displayName = entity.DisplayName?.UserLocalizedLabel?.[0]?.Label || entity.LogicalName;
        const logicalName = entity.LogicalName;
        
        // Buscar coincidencias por nombre de visualización o nombre lógico
        const isTargetTable = this.targetTables.some(targetName => {
          const targetLower = targetName.toLowerCase();
          return displayName.toLowerCase().includes(targetLower) || 
                 logicalName.toLowerCase().includes(targetLower) ||
                 targetLower.includes(displayName.toLowerCase()) ||
                 targetLower.includes(logicalName.toLowerCase());
        });
        
        if (isTargetTable) {
          console.log(`✅ Encontrada tabla objetivo: ${displayName} (${logicalName})`);
          
          const table = {
            logicalName: logicalName,
            displayName: displayName,
            description: entity.Description?.UserLocalizedLabel?.[0]?.Label || '',
            isCustomEntity: entity.IsCustomEntity,
            isActivity: entity.IsActivity,
            isIntersect: entity.IsIntersect,
            columns: []
          };
          
          // Procesar columnas
          if (entity.Attributes && entity.Attributes.length > 0) {
            entity.Attributes.forEach(attr => {
              const column = {
                logicalName: attr.LogicalName,
                displayName: attr.DisplayName?.UserLocalizedLabel?.[0]?.Label || attr.LogicalName,
                description: attr.Description?.UserLocalizedLabel?.[0]?.Label || '',
                dataType: attr.AttributeType,
                requiredLevel: attr.RequiredLevel,
                isPrimaryKey: attr.IsPrimaryId,
                isCustomField: attr.IsCustomAttribute
              };
              
              table.columns.push(column);
            });
          }
          
          specificTables.push(table);
        }
      });
      
      console.log(`✅ Se encontraron ${specificTables.length} tablas objetivo de las ${this.targetTables.length} solicitadas`);
      
      // Mostrar las tablas encontradas
      specificTables.forEach((table, index) => {
        console.log(`  ${index + 1}. ${table.displayName} (${table.logicalName}) - ${table.columns.length} columnas`);
      });
      
      return specificTables;
      
    } catch (error) {
      console.error('❌ Error obteniendo esquema de tablas específicas:', error.message);
      throw error;
    }
  }

  // Exportar esquema específico a XML
  async exportSpecificTablesToXML() {
    try {
      console.log('🚀 Iniciando exportación de las 18 tablas específicas...');
      
      // Probar conexión
      const connectionTest = await azureAuth.testConnection();
      if (!connectionTest.success) {
        throw new Error(`Falló la conexión: ${connectionTest.error}`);
      }
      
      console.log('✅ Conexión exitosa a Dataverse');
      console.log(`📊 Usuario ID: ${connectionTest.userId}`);
      console.log(`📊 Organización ID: ${connectionTest.organizationId}`);
      
      // Obtener esquema de tablas específicas
      const tables = await this.getSpecificTablesSchema();
      
      if (tables.length === 0) {
        console.warn('⚠️ No se encontraron tablas que coincidan con los nombres objetivo');
        console.log('🔍 Nombres objetivo buscados:');
        this.targetTables.forEach((name, index) => {
          console.log(`  ${index + 1}. ${name}`);
        });
        return {
          success: false,
          error: 'No se encontraron tablas que coincidan con los nombres objetivo'
        };
      }
      
      // Generar XML
      console.log('📝 Generando archivo XML de tablas específicas...');
      const xmlContent = this.createSpecificTablesXML(tables);
      
      // Guardar archivo
      fs.writeFileSync(this.outputFile, xmlContent, 'utf8');
      
      // Calcular total de columnas
      let totalColumns = 0;
      tables.forEach(table => {
        totalColumns += table.columns.length;
      });
      
      console.log(`✅ Esquema de tablas específicas exportado a: ${this.outputFile}`);
      console.log(`📊 Total de tablas encontradas: ${tables.length}`);
      console.log(`📊 Total de columnas: ${totalColumns}`);
      
      return {
        success: true,
        outputFile: this.outputFile,
        totalTables: tables.length,
        totalColumns: totalColumns,
        targetTables: this.targetTables,
        foundTables: tables.map(t => t.displayName)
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
    const exporter = new SpecificTablesExporter();
    
    console.log('🌐 Exportando esquema de las 18 tablas específicas de Azure Dataverse...');
    console.log(`📋 URL: ${process.env.AZURE_DATAVERSE_URL}`);
    console.log(`🔑 Tenant ID: ${process.env.AZURE_TENANT_ID}`);
    console.log(`🆔 Client ID: ${process.env.AZURE_CLIENT_ID}`);
    console.log('');
    console.log('🎯 Tablas objetivo:');
    exporter.targetTables.forEach((name, index) => {
      console.log(`  ${index + 1}. ${name}`);
    });
    console.log('');
    
    const result = await exporter.exportSpecificTablesToXML();
    
    if (result.success) {
      console.log('\n🎉 Exportación de tablas específicas completada!');
      console.log(`📁 Archivo generado: ${result.outputFile}`);
      console.log(`📊 Tablas encontradas: ${result.totalTables}`);
      console.log(`📊 Columnas totales: ${result.totalColumns}`);
      console.log('');
      console.log('📋 Tablas encontradas:');
      result.foundTables.forEach((name, index) => {
        console.log(`  ${index + 1}. ${name}`);
      });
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

module.exports = SpecificTablesExporter;
