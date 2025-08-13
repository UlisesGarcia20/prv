# 📊 Dataverse Field Mapping Guide

## 🔗 **Tabla de Mapeo: Dataverse ↔ Frontend**

### **1. CONTACTS (Tabla: `contacts`)**
| Frontend Field | Dataverse Field | Tipo | Notas |
|----------------|-----------------|------|-------|
| `id` | `contactid` | GUID | Identificador único |
| `first_name` | `firstname` | String | Nombre |
| `last_name` | `lastname` | String | Apellido |
| `email` | `emailaddress1` | String | Email principal |
| `phone` | `telephone1` | String | Teléfono principal |
| `job_title` | `jobtitle` | String | Cargo |
| `status` | `statuscode` | Int | 1=active, 2=inactive |
| `is_active` | `statecode` | Int | 0=active, 1=inactive |

### **2. SUBMISSIONS (Tabla: `prvc_submissions`)**
| Frontend Field | Dataverse Field | Tipo | Notas |
|----------------|-----------------|------|-------|
| `id` | `prvc_submissionid` | GUID | Identificador único |
| `title` | `prvc_name` | String | Título del documento |
| `status` | `statuscode` | Int | Mapeo: 448150000=draft, 448150001=submitted, 448150002=under_review, 448150003=approved, 448150004=rejected |
| `organization_id` | `_prvc_account_value` | GUID | Relación con accounts |
| `document_type_id` | `_prvc_documenttype_value` | GUID | Relación con prvc_documenttypes |
| `signed_date` | `prvc_signeddate` | DateTime | Fecha de firma |
| `created_at` | `createdon` | DateTime | Fecha de creación |
| `updated_at` | `modifiedon` | DateTime | Fecha de modificación |

### **3. DOCUMENT TYPES (Tabla: `prvc_documenttypes`)**
| Frontend Field | Dataverse Field | Tipo | Notas |
|----------------|-----------------|------|-------|
| `id` | `prvc_documenttypeid` | GUID | Identificador único |
| `name` | `prvc_name` | String | Nombre del tipo |
| `code` | `prvc_name` (derivado) | String | Generado automáticamente |
| `description` | `prvc_name` (derivado) | String | Mismo valor que name |
| `status` | `statuscode` | Int | 1=active, 2=inactive |

### **4. ORGANIZATIONS (Tabla: `accounts`)**
| Frontend Field | Dataverse Field | Tipo | Notas |
|----------------|-----------------|------|-------|
| `id` | `accountid` | GUID | Identificador único |
| `name` | `name` | String | Nombre de la organización |
| `code` | `accountnumber` | String | Código de la organización |
| `phone` | `telephone1` | String | Teléfono |
| `email` | `emailaddress1` | String | Email |
| `city` | `address1_city` | String | Ciudad |
| `state` | `address1_stateorprovince` | String | Estado |
| `country` | `address1_country` | String | País |
| `status` | `statuscode` | Int | 1=active, 2=inactive |

### **5. ANNOTATIONS (Tabla: `annotations`) - Para archivos**
| Frontend Field | Dataverse Field | Tipo | Notas |
|----------------|-----------------|------|-------|
| `id` | `annotationid` | GUID | Identificador único |
| `filename` | `filename` | String | Nombre del archivo |
| `filesize` | `filesize` | Int | Tamaño en bytes |
| `mimetype` | `mimetype` | String | Tipo MIME |
| `subject` | `subject` | String | Descripción |
| `objectid` | `_objectid_value` | GUID | ID del registro relacionado |
| `objecttypecode` | `objecttypecode` | String | Tipo de entidad (ej: "prvc_submission") |

## 🎯 **Códigos de Estado (Status Codes)**

### **Contacts Status:**
- `1` = Active
- `2` = Inactive

### **Submissions Status:**
- `448150000` = Draft
- `448150001` = Submitted
- `448150002` = Under Review
- `448150003` = Approved
- `448150004` = Rejected

### **Document Types Status:**
- `1` = Active
- `2` = Inactive

### **Organizations Status:**
- `1` = Active
- `2` = Inactive

## 🔧 **Ajustes Necesarios en Frontend**

### **1. Actualizar API Client (`lib/api.ts`)**
```typescript
// Ejemplo de mapeo para submissions
const mapSubmissionStatus = (statusCode: number): string => {
  switch (statusCode) {
    case 448150000: return 'draft';
    case 448150001: return 'submitted';
    case 448150002: return 'under_review';
    case 448150003: return 'approved';
    case 448150004: return 'rejected';
    default: return 'unknown';
  }
};
```

### **2. Actualizar Componentes de Frontend**
- **Dashboard**: Usar `status` mapeado en lugar de valores hardcodeados
- **Submissions**: Mostrar `title` en lugar de `name`
- **Contacts**: Usar `first_name` y `last_name` correctamente
- **Document Types**: Mostrar `name` del tipo de documento

### **3. Campos que Necesitan Atención Manual**

#### **❌ Campos NO Encontrados en Dataverse:**
1. **Fiscal Year**: No existe campo específico en `prvc_submissions`
   - **Solución**: Calcular desde `createdon` usando `new Date(createdon).getFullYear()`

2. **File Path/URL**: No existe en `prvc_submissions`
   - **Solución**: Usar tabla `annotations` con `objecttypecode = "prvc_submission"`

3. **Document Type Description**: No existe campo separado
   - **Solución**: Usar `prvc_name` como descripción

4. **Contact Organization**: No existe relación directa
   - **Solución**: Usar `_prvc_account_value` en submissions

#### **⚠️ Campos que Requieren Verificación:**
1. **Submission Source**: Existe `prvc_submissionsource` pero valores desconocidos
2. **Designees**: Existe `prvc_designeesauthorized` (boolean)
3. **AI Analysis**: Existe `prvc_aianalysis` (boolean)

## 📝 **Lista de Verificación para Frontend**

### **✅ Completado:**
- [x] Backend routes actualizadas
- [x] Mapeo de campos identificado
- [x] Códigos de estado documentados

### **🔄 Pendiente:**
- [ ] Actualizar `lib/api.ts` con mapeos correctos
- [ ] Actualizar componentes de dashboard
- [ ] Actualizar componentes de submissions
- [ ] Actualizar componentes de contacts
- [ ] Actualizar componentes de document types
- [ ] Implementar manejo de archivos via annotations
- [ ] Probar conexión completa frontend-backend-dataverse

### **❓ Requiere Verificación Manual:**
- [ ] Valores específicos de `prvc_submissionsource`
- [ ] Relaciones entre `prvc_designees` y submissions
- [ ] Manejo de archivos adjuntos
- [ ] Permisos de usuario en Dataverse

## 🚀 **Próximos Pasos**

1. **Actualizar API Client** con mapeos correctos
2. **Probar conexión** entre frontend y backend actualizado
3. **Verificar datos** en cada vista del frontend
4. **Implementar manejo de archivos** usando annotations
5. **Documentar valores específicos** de campos personalizados
