const { Sequelize, DataTypes } = require('sequelize');

// Crear instancia de Sequelize con SQLite
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './database.sqlite'
});

// Definir el modelo Proyecto
const Proyecto = sequelize.define('Proyecto', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: DataTypes.STRING,
    allowNull: false
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  fechaInicio: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  fechaFin: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  estado: {
    type: DataTypes.ENUM('En Espera', 'En Proceso', 'Revision', 'Soporte', 'Cerrado'),
    allowNull: false,
    defaultValue: 'En Espera'
  },
  tiempoAsignado: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  desarrollo: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  fechaCreacion: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: Sequelize.NOW
  }
}, {
  timestamps: false
});

// Definir el modelo Actividad
const Actividad = sequelize.define('Actividad', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  titulo: {
    type: DataTypes.STRING,
    allowNull: false
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  estado: {
    type: DataTypes.ENUM('PENDIENTE', 'PROCESO', 'FINALIZADO', 'DETENIDO'),
    allowNull: false,
    defaultValue: 'PENDIENTE'
  },
  proyectoId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Proyecto,
      key: 'id'
    }
  },
  fechaCreacion: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: Sequelize.NOW
  },
  fechaActualizacion: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: Sequelize.NOW
  }
}, {
  timestamps: false,
  tableName: 'Actividades'
});

// Definir el modelo NotaContexto
const NotaContexto = sequelize.define('NotaContexto', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  actividadId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Actividad,
      key: 'id'
    }
  },
  proyectoId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Proyecto,
      key: 'id'
    }
  },
  nota: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  fechaCreacion: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: Sequelize.NOW
  },
  tipo: {
    type: DataTypes.ENUM('ACTIVIDAD_DETENIDA', 'CIERRE_SESION'),
    allowNull: false
  }
}, {
  timestamps: false
});

// Definir relaciones
Proyecto.hasMany(Actividad, { foreignKey: 'proyectoId', as: 'actividades' });
Actividad.belongsTo(Proyecto, { foreignKey: 'proyectoId', as: 'proyecto' });

Proyecto.hasMany(NotaContexto, { foreignKey: 'proyectoId', as: 'notasContexto' });
NotaContexto.belongsTo(Proyecto, { foreignKey: 'proyectoId', as: 'proyecto' });

Actividad.hasMany(NotaContexto, { foreignKey: 'actividadId', as: 'notasContexto' });
NotaContexto.belongsTo(Actividad, { foreignKey: 'actividadId', as: 'actividad' });

// Sincronizar la base de datos
const initDB = async () => {
  try {
    await sequelize.sync({ force: false });
    console.log('Base de datos sincronizada correctamente');
  } catch (error) {
    console.error('Error al sincronizar la base de datos:', error);
  }
};

module.exports = {
  sequelize,
  Proyecto,
  Actividad,
  NotaContexto,
  initDB
};
