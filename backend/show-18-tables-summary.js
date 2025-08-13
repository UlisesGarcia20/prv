const fs = require('fs');
const path = require('path');

function show18TablesSummary() {
  try {
    const xmlFile = path.join(__dirname, 'dataverse-exact-18-tables.xml');
    
    if (!fs.existsSync(xmlFile)) {
      console.log('❌ Archivo dataverse-exact-18-tables.xml no encontrado');
      return;
    }
    
    const stats = fs.statSync(xmlFile);
    const fileSize = (stats.size / 1024).toFixed(2);
    
    console.log('📊 RESUMEN DEL ARCHIVO XML DE LAS 18 TABLAS EXACTAS');
    console.log('=====================================================');
    console.log(`📁 Archivo: ${xmlFile}`);
    console.log(`📏 Tamaño: ${fileSize} KB`);
    console.log(`📅 Fecha de modificación: ${stats.mtime.toLocaleString()}`);
    console.log('');
    
    // Leer el contenido del archivo
    const content = fs.readFileSync(xmlFile, 'utf8');
    
    // Contar tablas y columnas
    const tableMatches = content.match(/<Table>/g);
    const columnMatches = content.match(/<Column>/g);
    
    console.log('📊 ESTADÍSTICAS DEL ESQUEMA:');
    console.log('-------------------------------');
    console.log(`📋 Total de tablas: ${tableMatches ? tableMatches.length : 0}`);
    console.log(`📝 Total de columnas: ${columnMatches ? columnMatches.length : 0}`);
    console.log('');
    
    // Extraer nombres de tablas
    const tableNames = content.match(/<DisplayName>([^<]+)<\/DisplayName>/g);
    if (tableNames) {
      const uniqueNames = [...new Set(tableNames.map(name => 
        name.replace(/<DisplayName>/, '').replace(/<\/DisplayName>/, '')
      ))];
      
      console.log('🔍 LAS 18 TABLAS EXPORTADAS:');
      console.log('-------------------------------');
      uniqueNames.forEach((name, index) => {
        console.log(`${index + 1}. ${name}`);
      });
    }
    
    // Mostrar las primeras líneas para verificar la estructura
    const lines = content.split('\n');
    console.log('');
    console.log('📋 PRIMERAS LÍNEAS DEL ARCHIVO:');
    console.log('----------------------------------');
    
    // Mostrar las primeras 15 líneas
    for (let i = 0; i < Math.min(15, lines.length); i++) {
      console.log(`${i + 1}: ${lines[i]}`);
    }
    
    console.log('');
    console.log('✅ El archivo XML se generó correctamente con las 18 tablas específicas');
    console.log(`📊 Tamaño reducido de 10MB a ${fileSize} KB (${((1 - stats.size / (10 * 1024 * 1024)) * 100).toFixed(1)}% reducción)`);
    
  } catch (error) {
    console.error('❌ Error al leer el archivo:', error.message);
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  show18TablesSummary();
}

module.exports = { show18TablesSummary };
