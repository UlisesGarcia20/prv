const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'config.env') });
const azureAuth = require('./services/azureAuth');

class FilteredSchemaExporter {
  constructor() {
    this.dataverseUrl = process.env.AZURE_DATAVERSE_URL;
    this.outputFile = path.join(__dirname, 'dataverse-filtered-schema.xml');
  }

  // Crear XML del esquema filtrado
  createFilteredXML(tables, filters) {
    const xmlHeader = '<?xml version="1.0" encoding="UTF-8"?>';
    const xmlRoot = '<DataverseFilteredSchema>';
    const xmlFooter = '</DataverseFilteredSchema>';
    
    let xmlContent = xmlHeader + '\n' + xmlRoot + '\n';
    
    // Información del entorno y filtros aplicados
    xmlContent += `  <Environment>
    <URL>${this.dataverseUrl}</URL>
    <ExportDate>${new Date().toISOString()}</ExportDate>
    <TotalTables>${tables.length}</TotalTables>
    <FiltersApplied>${JSON.stringify(filters)}</FiltersApplied>
  </Environment>\n\n`;
    
    // Cada tabla filtrada
    tables.forEach(table => {
      xmlContent += `  <Table>
    <LogicalName>${this.escapeXML(table.logicalName)}</LogicalName>
    <DisplayName>${this.escapeXML(table.displayName)}</LogicalName>
    <Description>${this.escapeXML(table.description)}</Description>
    <IsCustomEntity>${table.isCustomEntity}</IsCustomEntity>
    <IsActivity>${table.isActivity}</IsActivity>
    <IsIntersect>${table.isIntersect}</IsIntersect>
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

  // Obtener esquema y aplicar filtros
  async getFilteredSchema(filters = {}) {
    try {
      console.log('🔍 Obteniendo esquema de Dataverse con filtros...');
      
      const response = await azureAuth.makeDataverseRequest(
        'GET', 
        'EntityDefinitions?$select=LogicalName,DisplayName,Description,IsCustomEntity,IsActivity,IsIntersect&$expand=Attributes($select=LogicalName,DisplayName,Description,AttributeType,RequiredLevel,IsPrimaryId,IsCustomAttribute)'
      );
      
      if (!response.value) {
        throw new Error('No se pudo obtener el esquema');
      }
      
      console.log(`✅ Se encontraron ${response.value.length} tablas totales`);
      
      const tables = [];
      
      response.value.forEach(entity => {
        const table = {
          logicalName: entity.LogicalName,
          displayName: entity.DisplayName?.UserLocalizedLabel?.[0]?.Label || entity.LogicalName,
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
        
        // Aplicar filtros
        if (this.shouldIncludeTable(table, filters)) {
          tables.push(table);
        }
      });
      
      console.log(`✅ Después de aplicar filtros: ${tables.length} tablas`);
      return tables;
      
    } catch (error) {
      console.error('❌ Error obteniendo esquema filtrado:', error.message);
      throw error;
    }
  }

  // Determinar si una tabla debe incluirse según los filtros
  shouldIncludeTable(table, filters) {
    // Filtro por nombres específicos
    if (filters.tableNames && filters.tableNames.length > 0) {
      const matchesName = filters.tableNames.some(name => 
        table.logicalName.toLowerCase().includes(name.toLowerCase()) ||
        table.displayName.toLowerCase().includes(name.toLowerCase())
      );
      if (!matchesName) return false;
    }
    
    // Filtro por tipo de entidad
    if (filters.onlyCustom && !table.isCustomEntity) return false;
    if (filters.onlyStandard && table.isCustomEntity) return false;
    
    // Filtro por actividad
    if (filters.onlyActivities && !table.isActivity) return false;
    if (filters.excludeActivities && table.isActivity) return false;
    
    // Filtro por intersección
    if (filters.onlyIntersect && !table.isIntersect) return false;
    if (filters.excludeIntersect && table.isIntersect) return false;
    
    return true;
  }

  // Exportar esquema filtrado a XML
  async exportFilteredToXML(filters = {}) {
    try {
      console.log('🚀 Iniciando exportación filtrada del esquema...');
      
      // Probar conexión
      const connectionTest = await azureAuth.testConnection();
      if (!connectionTest.success) {
        throw new Error(`Falló la conexión: ${connectionTest.error}`);
      }
      
      console.log('✅ Conexión exitosa a Dataverse');
      
      // Mostrar filtros aplicados
      if (Object.keys(filters).length > 0) {
        console.log('🔍 Filtros aplicados:', filters);
      }
      
      // Obtener esquema filtrado
      const tables = await this.getFilteredSchema(filters);
      
      // Generar XML
      console.log('📝 Generando archivo XML filtrado...');
      const xmlContent = this.createFilteredXML(tables, filters);
      
      // Guardar archivo
      fs.writeFileSync(this.outputFile, xmlContent, 'utf8');
      
      // Calcular total de columnas
      let totalColumns = 0;
      tables.forEach(table => {
        totalColumns += table.columns.length;
      });
      
      console.log(`✅ Esquema filtrado exportado a: ${this.outputFile}`);
      console.log(`📊 Total de tablas: ${tables.length}`);
      console.log(`📊 Total de columnas: ${totalColumns}`);
      
      return {
        success: true,
        outputFile: this.outputFile,
        totalTables: tables.length,
        totalColumns: totalColumns,
        filters: filters
      };
      
    } catch (error) {
      console.error('❌ Error durante la exportación filtrada:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

// Función principal con ejemplos de filtros
async function main() {
  try {
    const exporter = new FilteredSchemaExporter();
    
    console.log('🌐 Exportando esquema filtrado de Azure Dataverse...');
    console.log(`📋 URL: ${process.env.AZURE_DATAVERSE_URL}`);
    
    // Ejemplos de filtros - puedes modificar estos según tus necesidades
    const filters = {
      // Solo tablas con nombres específicos
      tableNames: ['account', 'contact', 'opportunity', 'lead'],
      
      // Solo entidades personalizadas
      onlyCustom: false,
      
      // Solo entidades estándar
      onlyStandard: false,
      
      // Solo actividades
      onlyActivities: false,
      
      // Excluir actividades
      excludeActivities: false,
      
      // Solo intersecciones
      onlyIntersect: false,
      
      // Excluir intersecciones
      excludeIntersect: false
    };
    
    // Para exportar solo tablas específicas, descomenta esta línea:
    // const filters = { tableNames: ['account', 'contact'] };
    
    // Para exportar solo entidades personalizadas, descomenta esta línea:
    // const filters = { onlyCustom: true };
    
    const result = await exporter.exportFilteredToXML(filters);
    
    if (result.success) {
      console.log('\n🎉 Exportación filtrada completada!');
      console.log(`📁 Archivo: ${result.outputFile}`);
      console.log(`📊 Tablas: ${result.totalTables}`);
      console.log(`📊 Columnas: ${result.totalColumns}`);
      console.log(`🔍 Filtros aplicados:`, result.filters);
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

module.exports = FilteredSchemaExporter;
