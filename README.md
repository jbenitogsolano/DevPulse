# DevPulse 🚀

Sistema de Gestión de Proyectos con Inteligencia de Negocio Integrada

## 📋 Descripción

DevPulse es una aplicación web moderna para la gestión de proyectos que incorpora inteligencia de negocio avanzada, incluyendo semáforos de salud, monitoreo de carga cognitiva y automatización inteligente del progreso.

## ✨ Características Principales

### 🎯 Gestión de Proyectos
- **Creación y edición** de proyectos con información completa
- **Estados múltiples**: En Espera, En Proceso, Revisión, Soporte, Finalizado, Cerrado
- **Asignación de tiempo** y seguimiento de desarrollo
- **Gestión de fechas** de inicio y fin

### 🤖 Inteligencia de Negocio
- **Semáforo de Salud**: Algoritmo que evalúa el estado del proyecto
  - 🟢 **Verde**: En tiempo o adelantado
  - 🟡 **Amarillo**: Leve retraso (< 15%)
  - 🔴 **Rojo**: Retraso crítico (≥ 15%) o vencido
  - ⚫ **Gris**: Sin fecha de inicio/fin definida

- **Carga Cognitiva**: Monitoreo del tiempo asignado total
  - ⚠️ **Alerta automática** si supera el 80%
  - 📊 **Visualización en tiempo real**

### 🔄 Automatización Inteligente
- **Progreso Automático**: Calculado basado en actividades finalizadas
- **Actualización en Tiempo Real**: Al crear/editar/eliminar actividades
- **Persistencia Automática**: Guardado en base de datos SQLite

### 🎨 Interfaz de Usuario Avanzada
- **Layout de 3 Columnas**: Visualización optimizada del portafolio
- **Vistas Separadas**: Proyectos Activos vs Cerrados
- **Tooltips Inteligentes**: Información detallada al hover
- **Diseño Responsivo**: Adaptado a desktop, tablet y móvil
- **Semáforos Visuales**: Bordes y badges de color

## 🏗️ Arquitectura

### Backend
- **Node.js** con **Express**
- **SQLite** con **Sequelize ORM**
- **REST API** con endpoints especializados
- **Manejo de errores** robusto

### Frontend
- **Vanilla JavaScript** (sin frameworks)
- **CSS3** con diseño moderno
- **HTML5** semántico
- **Responsive Design**

### Base de Datos
- **SQLite** para portabilidad
- **3 Tablas principales**:
  - `Proyectos`: Información de proyectos
  - `Actividades`: Tareas de cada proyecto
  - `NotaContextos`: Notas de contexto

## 🚀 Instalación y Ejecución

### Prerrequisitos
- Node.js (versión 14 o superior)
- npm o yarn

### Pasos

1. **Clonar el repositorio**
   ```bash
   git clone <repository-url>
   cd DevPulse
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Iniciar el servidor**
   ```bash
   npm start
   ```

4. **Acceder a la aplicación**
   ```
   http://localhost:3001
   ```

## 📚 Endpoints de la API

### Proyectos
- `GET /proyectos/con-salud` - Obtener proyectos activos con salud
- `GET /proyectos/cerrados` - Obtener proyectos cerrados
- `GET /proyectos/:id` - Obtener proyecto específico
- `POST /proyectos` - Crear nuevo proyecto
- `PUT /proyectos/:id` - Actualizar proyecto
- `DELETE /proyectos/:id` - Eliminar proyecto
- `PUT /proyectos/:id/reabrir` - Reabrir proyecto cerrado

### Actividades
- `GET /proyectos/:proyectoId/actividades` - Listar actividades
- `POST /proyectos/:proyectoId/actividades` - Crear actividad
- `GET /actividades/:id` - Obtener actividad
- `PUT /actividades/:id` - Actualizar actividad
- `DELETE /actividades/:id` - Eliminar actividad

### Salud y Monitoreo
- `GET /proyectos/:id/salud` - Obtener semáforo de salud
- `GET /salud/cognitiva` - Obtener estado de carga cognitiva

### Notas de Contexto
- `POST /actividades/:actividadId/notas` - Crear nota
- `GET /notas/ultimas` - Obtener últimas notas

## 🧮 Algoritmos de Inteligencia

### Semáforo de Salud
```javascript
ProgresoEsperado = (FechaActual - FechaInicio) / (FechaFin - FechaInicio)

Color:
- Verde: Desarrollo >= ProgresoEsperado
- Amarillo: ProgresoEsperado - Desarrollo < 15%
- Rojo: ProgresoEsperado - Desarrollo >= 15% o FechaActual > FechaFin
- Gris: Sin fechas definidas
```

### Carga Cognitiva
```javascript
TiempoTotal = Σ(tiempoAsignado de proyectos activos)

Alerta:
- Activa si TiempoTotal > 80%
- Muestra porcentaje y proyectos en riesgo
```

### Progreso Automático
```javascript
Desarrollo = (ActividadesFinalizadas / TotalActividades) × 100
```

## 🎨 Guía de Usuario

### Flujo de Trabajo Principal

1. **Crear Proyecto**: Formulario completo con fechas y tiempo asignado
2. **Gestionar Actividades**: Crear tareas y actualizar estados
3. **Monitorear Salud**: Visualizar semáforos y tooltips
4. **Controlar Carga**: Revisar alertas cognitivas
5. **Cerrar Proyectos**: Mover a vista de cerrados
6. **Reabrir si es necesario**: Funcionalidad de recuperación

### Vistas de Navegación

#### 📋 Proyectos Activos
- Proyectos en curso
- Botón "Nuevo Proyecto" visible
- Acciones: Editar, Actividades

#### 📁 Proyectos Cerrados
- Proyectos finalizados/cerrados
- Sin botón de creación
- Acciones: Reabrir, Actividades

### Indicadores Visuales

- **Bordes de color**: Estado de salud del proyecto
- **Badges**: Puntos de color en esquina superior derecha
- **Tooltips**: Información detallada al hover
- **Barras de progreso**: Desarrollo vs. Tiempo asignado

## 📱 Diseño Responsivo

### Desktop (> 1200px)
- 3 columnas de proyectos
- Espaciado optimizado
- Tooltips completos

### Tablet (768px - 1200px)
- 2 columnas de proyectos
- Botones adaptados
- Navegación touch-friendly

### Móvil (< 768px)
- 1 columna completa
- Botones full-width
- Tooltips compactos

## 🔧 Configuración

### Variables de Entorno
```bash
PORT=3001  # Puerto del servidor
```

### Base de Datos
- **Archivo**: `database.sqlite`
- **Ubicación**: Raíz del proyecto
- **Backup**: Manual (copiar archivo)

## 🐛 Solución de Problemas

### Problemas Comunes

#### Servidor no inicia
```bash
# Verificar puerto en uso
netstat -ano | findstr :3001

# Terminar procesos
taskkill /F /PID <PID>

# Cambiar puerto si es necesario
# Editar server.js: const PORT = process.env.PORT || 3002;
```

#### Error de conexión
```bash
# Verificar que el servidor esté corriendo
node server.js

# Actualizar API_URL en script.js
const API_URL = 'http://localhost:3001';
```

## 📈 Roadmap Futuro

### Próximas Características
- [ ] Autenticación de usuarios
- [ ] Roles y permisos
- [ ] Dashboard analítico
- [ ] Exportación de reportes
- [ ] Integración con calendarios
- [ ] Notificaciones por email
- [ ] API REST completa
- [ ] Tests automatizados

### Mejoras Técnicas
- [ ] Migración a TypeScript
- [ ] Framework frontend (React/Vue)
- [ ] Docker containerización
- [ ] CI/CD pipeline
- [ ] Base de datos PostgreSQL

## 🤝 Contribución

### Guía para Contribuir
1. Fork del proyecto
2. Crear rama feature
3. Implementar cambios
4. Tests y documentación
5. Pull Request

### Estándares de Código
- JavaScript ES6+
- CSS3 con BEM
- HTML5 semántico
- Comentarios descriptivos

## 📄 Licencia

MIT License - Ver archivo LICENSE para detalles

## 👥 Equipo

- **Desarrollo**: [Tu Nombre]
- **Diseño**: [Nombre del Diseñador]
- **Testing**: [Nombre del Tester]

## 📞 Contacto

- **Email**: tu-email@ejemplo.com
- **GitHub**: github.com/tu-usuario
- **LinkedIn**: linkedin.com/in/tu-perfil

---

## 🎯 Versión Actual

**v1.0.0** - Sprint 4 Completo

### Features Implementadas:
- ✅ Gestión completa de proyectos
- ✅ Inteligencia de negocio (semáforos, carga cognitiva)
- ✅ Automatización de progreso
- ✅ UI/UX avanzada y responsiva
- ✅ Separación proyectos activos/cerrados
- ✅ Funcionalidad de reabrir proyectos

**DevPulse - Transformando la Gestión de Proyectos con Inteligencia Artificial** 🚀
