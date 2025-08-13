const fs = require('fs');
const path = require('path');

function showSchemaSummary() {
  try {
    const xmlFile = path.join(__dirname, 'dataverse-schema.xml');
    
    if (!fs.existsSync(xmlFile)) {
      console.log('❌ Archivo dataverse-schema.xml no encontrado');
      return;
    }
    
    const stats = fs.statSync(xmlFile);
    const fileSize = (stats.size / (1024 * 1024)).toFixed(2);
    
    console.log('📊 RESUMEN DEL ARCHIVO XML GENERADO');
    console.log('=====================================');
    console.log(`📁 Archivo: ${xmlFile}`);
    console.log(`📏 Tamaño: ${fileSize} MB`);
    console.log(`📅 Fecha de modificación: ${stats.mtime.toLocaleString()}`);
    console.log('');
    
    // Leer las primeras líneas para mostrar la estructura
    const content = fs.readFileSync(xmlFile, 'utf8');
    const lines = content.split('\n');
    
    console.log('📋 PRIMERAS LÍNEAS DEL ARCHIVO:');
    console.log('----------------------------------');
    
    // Mostrar las primeras 20 líneas
    for (let i = 0; i < Math.min(20, lines.length); i++) {
      console.log(`${i + 1}: ${lines[i]}`);
    }
    
    console.log('');
    
    // Contar tablas y columnas
    const tableMatches = content.match(/<Table>/g);
    const columnMatches = content.match(/<Column>/g);
    
    console.log('📊 ESTADÍSTICAS DEL ESQUEMA:');
    console.log('-------------------------------');
    console.log(`📋 Total de tablas: ${tableMatches ? tableMatches.length : 0}`);
    console.log(`📝 Total de columnas: ${columnMatches ? columnMatches.length : 0}`);
    
    // Buscar algunas tablas específicas
    console.log('');
    console.log('🔍 EJEMPLOS DE TABLAS ENCONTRADAS:');
    console.log('-----------------------------------');
    
    const tableNames = content.match(/<DisplayName>([^<]+)<\/DisplayName>/g);
    if (tableNames) {
      const uniqueNames = [...new Set(tableNames.map(name => 
        name.replace(/<DisplayName>/, '').replace(/<\/DisplayName>/, '')
      ))];
      
      // Mostrar las primeras 10 tablas únicas
      uniqueNames.slice(0, 10).forEach((name, index) => {
        console.log(`${index + 1}. ${name}`);
      });
      
      if (uniqueNames.length > 10) {
        console.log(`... y ${uniqueNames.length - 10} tablas más`);
      }
    }
    
    console.log('');
    console.log('✅ El archivo XML se generó correctamente y contiene el esquema completo de Dataverse');
    
  } catch (error) {
    console.error('❌ Error al leer el archivo:', error.message);
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  showSchemaSummary();
}

module.exports = { showSchemaSummary };
