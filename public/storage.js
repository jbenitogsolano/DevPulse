/**
 * LocalStorageManager - Gestor de almacenamiento local para DevPulse
 * Maneja toda la persistencia de datos usando localStorage del navegador
 */
class LocalStorageManager {
    
    // Claves de almacenamiento
    static KEYS = {
        PROJECTS: 'devpulse_projects',
        ACTIVITIES: 'devpulse_activities',
        NOTES: 'devpulse_notes',
        SETTINGS: 'devpulse_settings'
    };

    // Estados de proyectos
    static PROJECT_STATES = {
        ACTIVE: ['En Espera', 'En Proceso', 'Revision', 'Soporte'],
        CLOSED: ['Finalizado', 'Cerrado']
    };

    // Estados de actividades
    static ACTIVITY_STATES = ['PENDIENTE', 'EN_PROGRESO', 'DETENIDO', 'FINALIZADO'];

    /**
     * Genera un ID único usando timestamp y random
     */
    static generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    /**
     * Inicializa el almacenamiento si está vacío
     */
    static initializeStorage() {
        if (!localStorage.getItem(this.KEYS.PROJECTS)) {
            localStorage.setItem(this.KEYS.PROJECTS, JSON.stringify([]));
        }
        if (!localStorage.getItem(this.KEYS.ACTIVITIES)) {
            localStorage.setItem(this.KEYS.ACTIVITIES, JSON.stringify([]));
        }
        if (!localStorage.getItem(this.KEYS.NOTES)) {
            localStorage.setItem(this.KEYS.NOTES, JSON.stringify([]));
        }
        if (!localStorage.getItem(this.KEYS.SETTINGS)) {
            localStorage.setItem(this.KEYS.SETTINGS, JSON.stringify({
                theme: 'light',
                autoSave: true,
                notifications: true
            }));
        }
    }

    /**
     * Obtiene todos los proyectos
     */
    static getProjects() {
        this.initializeStorage();
        return JSON.parse(localStorage.getItem(this.KEYS.PROJECTS) || '[]');
    }

    /**
     * Obtiene un proyecto por ID
     */
    static getProject(id) {
        const projects = this.getProjects();
        return projects.find(p => p.id === id) || null;
    }

    /**
     * Crea un nuevo proyecto
     */
    static createProject(data) {
        const projects = this.getProjects();
        const newProject = {
            id: this.generateId(),
            ...data,
            fechaCreacion: new Date().toISOString(),
            fechaActualizacion: new Date().toISOString(),
            desarrollo: data.desarrollo || 0
        };
        
        projects.push(newProject);
        this.saveProjects(projects);
        return newProject;
    }

    /**
     * Actualiza un proyecto
     */
    static updateProject(id, data) {
        const projects = this.getProjects();
        const index = projects.findIndex(p => p.id === id);
        
        if (index === -1) return null;
        
        projects[index] = {
            ...projects[index],
            ...data,
            fechaActualizacion: new Date().toISOString()
        };
        
        this.saveProjects(projects);
        return projects[index];
    }

    /**
     * Elimina un proyecto
     */
    static deleteProject(id) {
        const projects = this.getProjects();
        const filteredProjects = projects.filter(p => p.id !== id);
        
        if (filteredProjects.length === projects.length) return false;
        
        this.saveProjects(filteredProjects);
        
        // Eliminar actividades y notas asociadas
        const activities = this.getActivities().filter(a => a.proyectoId !== id);
        this.saveActivities(activities);
        
        const notes = this.getNotes().filter(n => {
            const activity = this.getActivity(n.actividadId);
            return !activity || activity.proyectoId !== id;
        });
        this.saveNotes(notes);
        
        return true;
    }

    /**
     * Obtiene proyectos activos
     */
    static getActiveProjects() {
        return this.getProjects().filter(p => 
            this.PROJECT_STATES.ACTIVE.includes(p.estado)
        );
    }

    /**
     * Obtiene proyectos cerrados
     */
    static getClosedProjects() {
        return this.getProjects().filter(p => 
            this.PROJECT_STATES.CLOSED.includes(p.estado)
        );
    }

    /**
     * Reabre un proyecto cerrado
     */
    static reopenProject(id) {
        const project = this.getProject(id);
        if (!project) return null;
        
        if (!this.PROJECT_STATES.CLOSED.includes(project.estado)) {
            return null; // No está cerrado
        }
        
        return this.updateProject(id, { 
            estado: 'En Proceso',
            fechaActualizacion: new Date().toISOString()
        });
    }

    /**
     * Guarda proyectos en localStorage
     */
    static saveProjects(projects) {
        localStorage.setItem(this.KEYS.PROJECTS, JSON.stringify(projects));
    }

    /**
     * Obtiene actividades de un proyecto
     */
    static getActivities(proyectoId = null) {
        this.initializeStorage();
        const activities = JSON.parse(localStorage.getItem(this.KEYS.ACTIVITIES) || '[]');
        
        if (proyectoId) {
            return activities.filter(a => a.proyectoId === proyectoId);
        }
        
        return activities;
    }

    /**
     * Obtiene una actividad por ID
     */
    static getActivity(id) {
        const activities = this.getActivities();
        return activities.find(a => a.id === id) || null;
    }

    /**
     * Crea una nueva actividad
     */
    static createActivity(data) {
        const activities = this.getActivities();
        const newActivity = {
            id: this.generateId(),
            ...data,
            fechaCreacion: new Date().toISOString(),
            fechaActualizacion: new Date().toISOString()
        };
        
        activities.push(newActivity);
        this.saveActivities(activities);
        
        // Actualizar desarrollo del proyecto
        this.updateProjectDevelopment(data.proyectoId);
        
        return newActivity;
    }

    /**
     * Actualiza una actividad
     */
    static updateActivity(id, data) {
        const activities = this.getActivities();
        const index = activities.findIndex(a => a.id === id);
        
        if (index === -1) return null;
        
        activities[index] = {
            ...activities[index],
            ...data,
            fechaActualizacion: new Date().toISOString()
        };
        
        this.saveActivities(activities);
        
        // Actualizar desarrollo del proyecto
        this.updateProjectDevelopment(activities[index].proyectoId);
        
        return activities[index];
    }

    /**
     * Elimina una actividad
     */
    static deleteActivity(id) {
        const activities = this.getActivities();
        const activity = activities.find(a => a.id === id);
        
        if (!activity) return false;
        
        const filteredActivities = activities.filter(a => a.id !== id);
        this.saveActivities(filteredActivities);
        
        // Eliminar notas asociadas
        const notes = this.getNotes().filter(n => n.actividadId !== id);
        this.saveNotes(notes);
        
        // Actualizar desarrollo del proyecto
        this.updateProjectDevelopment(activity.proyectoId);
        
        return true;
    }

    /**
     * Actualiza el porcentaje de desarrollo de un proyecto
     * CORREGIDA: Error con variable 'desarrollo' no definida
     */
    static updateProjectDevelopment(proyectoId) {
        const project = this.getProject(proyectoId);
        if (!project) return;
        
        const activities = this.getActivities(proyectoId);
        
        if (activities.length === 0) {
            // Si no hay actividades, el desarrollo es 0
            this.updateProject(proyectoId, { desarrollo: 0 });
            return;
        }
        
        // Calcular desarrollo basado en actividades finalizadas
        const finishedActivities = activities.filter(a => a.estado === 'FINALIZADO');
        const desarrollo = Math.round((finishedActivities.length / activities.length) * 100);
        
        // Actualizar el proyecto con el nuevo desarrollo
        this.updateProject(proyectoId, { desarrollo });
    }

    /**
     * Guarda actividades en localStorage
     */
    static saveActivities(activities) {
        localStorage.setItem(this.KEYS.ACTIVITIES, JSON.stringify(activities));
    }

    /**
     * Obtiene notas de una actividad
     */
    static getNotes(actividadId = null) {
        this.initializeStorage();
        const notes = JSON.parse(localStorage.getItem(this.KEYS.NOTES) || '[]');
        
        if (actividadId) {
            return notes.filter(n => n.actividadId === actividadId);
        }
        
        return notes;
    }

    /**
     * Crea una nueva nota
     */
    static createNote(data) {
        const notes = this.getNotes();
        const newNote = {
            id: this.generateId(),
            ...data,
            fechaCreacion: new Date().toISOString()
        };
        
        notes.push(newNote);
        this.saveNotes(notes);
        return newNote;
    }

    /**
     * Guarda notas en localStorage
     */
    static saveNotes(notes) {
        localStorage.setItem(this.KEYS.NOTES, JSON.stringify(notes));
    }

    /**
     * Obtiene las últimas notas (para dashboard)
     */
    static getLatestNotes(limit = 10) {
        const notes = this.getNotes();
        return notes
            .sort((a, b) => new Date(b.fechaCreacion) - new Date(a.fechaCreacion))
            .slice(0, limit);
    }

    /**
     * Obtiene configuración
     */
    static getSettings() {
        this.initializeStorage();
        return JSON.parse(localStorage.getItem(this.KEYS.SETTINGS) || '{}');
    }

    /**
     * Actualiza configuración
     */
    static updateSettings(data) {
        const currentSettings = this.getSettings();
        const newSettings = { ...currentSettings, ...data };
        localStorage.setItem(this.KEYS.SETTINGS, JSON.stringify(newSettings));
        return newSettings;
    }

    /**
     * Exporta todos los datos
     */
    static exportData() {
        return {
            projects: this.getProjects(),
            activities: this.getActivities(),
            notes: this.getNotes(),
            settings: this.getSettings(),
            exportDate: new Date().toISOString()
        };
    }

    /**
     * Importa datos
     */
    static importData(data) {
        if (data.projects) {
            this.saveProjects(data.projects);
        }
        if (data.activities) {
            this.saveActivities(data.activities);
        }
        if (data.notes) {
            this.saveNotes(data.notes);
        }
        if (data.settings) {
            localStorage.setItem(this.KEYS.SETTINGS, JSON.stringify(data.settings));
        }
        return true;
    }

    /**
     * Limpia todos los datos
     */
    static clearAll() {
        localStorage.removeItem(this.KEYS.PROJECTS);
        localStorage.removeItem(this.KEYS.ACTIVITIES);
        localStorage.removeItem(this.KEYS.NOTES);
        localStorage.removeItem(this.KEYS.SETTINGS);
        this.initializeStorage();
    }

    /**
     * Obtiene estadísticas generales
     */
    static getStats() {
        const projects = this.getProjects();
        const activities = this.getActivities();
        const notes = this.getNotes();
        
        const activeProjects = projects.filter(p => 
            this.PROJECT_STATES.ACTIVE.includes(p.estado)
        );
        
        const closedProjects = projects.filter(p => 
            this.PROJECT_STATES.CLOSED.includes(p.estado)
        );
        
        const finishedActivities = activities.filter(a => a.estado === 'FINALIZADO');
        
        return {
            totalProjects: projects.length,
            activeProjects: activeProjects.length,
            closedProjects: closedProjects.length,
            totalActivities: activities.length,
            finishedActivities: finishedActivities.length,
            totalNotes: notes.length,
            averageProgress: projects.length > 0 
                ? Math.round(projects.reduce((sum, p) => sum + (p.desarrollo || 0), 0) / projects.length)
                : 0
        };
    }

    /**
     * Obtiene uso de almacenamiento
     */
    static getStorageUsage() {
        let totalSize = 0;
        
        Object.values(this.KEYS).forEach(key => {
            const data = localStorage.getItem(key) || '';
            totalSize += new Blob([data]).size;
        });
        
        return {
            usedBytes: totalSize,
            usedKB: Math.round(totalSize / 1024 * 100) / 100,
            usedMB: Math.round(totalSize / (1024 * 1024) * 100) / 100
        };
    }

    /**
     * Verifica si hay datos de ejemplo
     */
    static hasSampleData() {
        const projects = this.getProjects();
        return projects.length > 0;
    }

}

// Inicializar el almacenamiento cuando se carga el script
LocalStorageManager.initializeStorage();
