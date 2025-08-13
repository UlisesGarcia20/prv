const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'config.env') });
const azureAuth = require('./services/azureAuth');

class Exact18TablesExporter {
  constructor() {
    this.dataverseUrl = process.env.AZURE_DATAVERSE_URL;
    this.outputFile = path.join(__dirname, 'dataverse-exact-18-tables.xml');
    
    // Mapeo exacto de las 18 tablas con sus nombres lógicos en Dataverse
    this.exactTableMapping = {
      'Case': ['prv_case', 'incident'],
      'Case Management': ['prvc_casemanagement', 'msdyn_incident'],
      'Contact': ['contact'],
      'Customer Approval': ['msdyn_approval', 'approval'],
      'Designee': ['prvc_designee', 'designee'],
      'Document Type': ['prvc_documenttype', 'documenttype'],
      'Email': ['email'],
      'Expired Process': ['msdyn_expiredprocess', 'expiredprocess'],
      'FAQ': ['prvc_faq', 'knowledgefaq'],
      'KnowledgeBase': ['prvc_knowledgebase', 'knowledgebaserecord'],
      'New Process': ['msdyn_newprocess', 'newprocess'],
      'Note': ['annotation'],
      'Organization': ['organization'],
      'Prompt': ['prvc_prompt', 'prompt'],
      'Register Process': ['msdyn_registerprocess', 'registerprocess'],
      'Submission': ['prvc_submission', 'submission'],
      'Task': ['task'],
      'User': ['systemuser', 'user']
    };
  }

  // Crear XML del esquema exacto
  createExactTablesXML(tables) {
    const xmlHeader = '<?xml version="1.0" encoding="UTF-8"?>';
    const xmlRoot = '<DataverseExact18Tables>';
    const xmlFooter = '</DataverseExact18Tables>';
    
    let xmlContent = xmlHeader + '\n' + xmlRoot + '\n';
    
    // Información del entorno
    xmlContent += `  <Environment>
    <URL>${this.dataverseUrl}</URL>
    <ExportDate>${new Date().toISOString()}</ExportDate>
    <TotalTables>${tables.length}</TotalTables>
    <TablesRequested>18</TablesRequested>
    <Note>Exportación exacta de las 18 tablas del sistema mostradas en la imagen</Note>
  </Environment>\n\n`;
    
    // Cada tabla exacta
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

  // Obtener esquema de exactamente las 18 tablas
  async getExact18TablesSchema() {
    try {
      console.log('🔍 Obteniendo esquema de exactamente las 18 tablas...');
      
      // Obtener todas las tablas primero
      const response = await azureAuth.makeDataverseRequest(
        'GET', 
        'EntityDefinitions?$select=LogicalName,DisplayName,Description,IsCustomEntity,IsActivity,IsIntersect&$expand=Attributes($select=LogicalName,DisplayName,Description,AttributeType,RequiredLevel,IsPrimaryId,IsCustomAttribute)'
      );
      
      if (!response.value) {
        throw new Error('No se pudo obtener el esquema');
      }
      
      console.log(`✅ Se encontraron ${response.value.length} tablas totales en Dataverse`);
      
      const exactTables = [];
      const foundTableNames = [];
      
      // Buscar exactamente las 18 tablas objetivo
      for (const [targetName, possibleLogicalNames] of Object.entries(this.exactTableMapping)) {
        let foundTable = null;
        
        // Buscar por nombre lógico exacto primero
        for (const logicalName of possibleLogicalNames) {
          const entity = response.value.find(e => e.LogicalName === logicalName);
          if (entity) {
            foundTable = entity;
            break;
          }
        }
        
        // Si no se encontró por nombre lógico, buscar por nombre de visualización
        if (!foundTable) {
          foundTable = response.value.find(e => {
            const displayName = e.DisplayName?.UserLocalizedLabel?.[0]?.Label || '';
            return displayName.toLowerCase().includes(targetName.toLowerCase()) ||
                   targetName.toLowerCase().includes(displayName.toLowerCase());
          });
        }
        
        if (foundTable) {
          const displayName = foundTable.DisplayName?.UserLocalizedLabel?.[0]?.Label || foundTable.LogicalName;
          console.log(`✅ Encontrada tabla: ${targetName} -> ${displayName} (${foundTable.LogicalName})`);
          
          const table = {
            logicalName: foundTable.LogicalName,
            displayName: displayName,
            description: foundTable.Description?.UserLocalizedLabel?.[0]?.Label || '',
            isCustomEntity: foundTable.IsCustomEntity,
            isActivity: foundTable.IsActivity,
            isIntersect: foundTable.IsIntersect,
            columns: []
          };
          
          // Procesar columnas
          if (foundTable.Attributes && foundTable.Attributes.length > 0) {
            foundTable.Attributes.forEach(attr => {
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
          
          exactTables.push(table);
          foundTableNames.push(targetName);
        } else {
          console.warn(`⚠️ No se encontró tabla para: ${targetName}`);
        }
      }
      
      console.log(`\n✅ Se encontraron ${exactTables.length} de las 18 tablas objetivo`);
      
      // Mostrar resumen de las tablas encontradas
      exactTables.forEach((table, index) => {
        console.log(`  ${index + 1}. ${table.displayName} (${table.logicalName}) - ${table.columns.length} columnas`);
      });
      
      // Mostrar tablas no encontradas
      const notFound = Object.keys(this.exactTableMapping).filter(name => !foundTableNames.includes(name));
      if (notFound.length > 0) {
        console.log(`\n⚠️ Tablas no encontradas (${notFound.length}):`);
        notFound.forEach(name => console.log(`  - ${name}`));
      }
      
      return exactTables;
      
    } catch (error) {
      console.error('❌ Error obteniendo esquema de las 18 tablas exactas:', error.message);
      throw error;
    }
  }

  // Exportar esquema exacto a XML
  async exportExact18TablesToXML() {
    try {
      console.log('🚀 Iniciando exportación de exactamente las 18 tablas...');
      
      // Probar conexión
      const connectionTest = await azureAuth.testConnection();
      if (!connectionTest.success) {
        throw new Error(`Falló la conexión: ${connectionTest.error}`);
      }
      
      console.log('✅ Conexión exitosa a Dataverse');
      console.log(`📊 Usuario ID: ${connectionTest.userId}`);
      console.log(`📊 Organización ID: ${connectionTest.organizationId}`);
      
      // Obtener esquema de las 18 tablas exactas
      const tables = await this.getExact18TablesSchema();
      
      if (tables.length === 0) {
        console.error('❌ No se encontró ninguna de las 18 tablas objetivo');
        return {
          success: false,
          error: 'No se encontró ninguna de las 18 tablas objetivo'
        };
      }
      
      // Generar XML
      console.log('📝 Generando archivo XML de las 18 tablas exactas...');
      const xmlContent = this.createExactTablesXML(tables);
      
      // Guardar archivo
      fs.writeFileSync(this.outputFile, xmlContent, 'utf8');
      
      // Calcular total de columnas
      let totalColumns = 0;
      tables.forEach(table => {
        totalColumns += table.columns.length;
      });
      
      console.log(`✅ Esquema de las 18 tablas exactas exportado a: ${this.outputFile}`);
      console.log(`📊 Total de tablas encontradas: ${tables.length}/18`);
      console.log(`📊 Total de columnas: ${totalColumns}`);
      
      return {
        success: true,
        outputFile: this.outputFile,
        totalTables: tables.length,
        totalColumns: totalColumns,
        targetTables: Object.keys(this.exactTableMapping),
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
    const exporter = new Exact18TablesExporter();
    
    console.log('🌐 Exportando esquema de exactamente las 18 tablas de Azure Dataverse...');
    console.log(`📋 URL: ${process.env.AZURE_DATAVERSE_URL}`);
    console.log(`🔑 Tenant ID: ${process.env.AZURE_TENANT_ID}`);
    console.log(`🆔 Client ID: ${process.env.AZURE_CLIENT_ID}`);
    console.log('');
    console.log('🎯 Las 18 tablas objetivo:');
    Object.keys(exporter.exactTableMapping).forEach((name, index) => {
      console.log(`  ${index + 1}. ${name}`);
    });
    console.log('');
    
    const result = await exporter.exportExact18TablesToXML();
    
    if (result.success) {
      console.log('\n🎉 Exportación de las 18 tablas exactas completada!');
      console.log(`📁 Archivo generado: ${result.outputFile}`);
      console.log(`📊 Tablas encontradas: ${result.totalTables}/18`);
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

module.exports = Exact18TablesExporter;
