/**
 * DataModel.js
 * Modelado de datos y lógica para gestión de usuarios, ingresos y gastos
 */

class DataModel {
  constructor() {
    this.STORAGE_KEY = 'finanzas_personales_data';
    this.loadData();
  }

  // ==================== INICIALIZACIÓN ====================
  
  loadData() {
    const savedData = localStorage.getItem(this.STORAGE_KEY);
    if (savedData) {
      try {
        const data = JSON.parse(savedData);
        this.users = data.users || {};
        this.currentUserId = data.currentUserId || null;
      } catch (e) {
        console.error('Error al cargar datos:', e);
        this.initializeEmptyData();
      }
    } else {
      this.initializeEmptyData();
    }
  }

  initializeEmptyData() {
    this.users = {};
    this.currentUserId = null;
  }

  saveData() {
    const data = {
      users: this.users,
      currentUserId: this.currentUserId
    };
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
  }

  // ==================== GESTIÓN DE USUARIOS ====================

  /**
   * Registra un nuevo usuario
   * @param {string} username - Nombre de usuario único
   * @param {string} email - Email del usuario
   * @param {string} password - Contraseña (en producción debe hasharse)
   * @returns {object} {success: boolean, message: string}
   */
  registerUser(username, email, password) {
    // Validaciones básicas
    if (!username || !email || !password) {
      return { success: false, message: 'Todos los campos son obligatorios' };
    }

    if (this.users[username]) {
      return { success: false, message: 'El usuario ya existe' };
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { success: false, message: 'Email no válido' };
    }

    if (password.length < 6) {
      return { success: false, message: 'La contraseña debe tener al menos 6 caracteres' };
    }

    // Crear usuario
    this.users[username] = {
      id: username,
      username,
      email,
      password, // En producción: hashear con bcrypt
      createdAt: new Date().toISOString(),
      ingresos: [],
      gastos: [],
      categorias: this.getDefaultCategories()
    };

    this.saveData();
    return { success: true, message: 'Usuario registrado exitosamente' };
  }

  /**
   * Inicia sesión con usuario y contraseña
   * @param {string} username
   * @param {string} password
   * @returns {object} {success: boolean, message: string}
   */
  loginUser(username, password) {
    if (!this.users[username]) {
      return { success: false, message: 'Usuario no encontrado' };
    }

    if (this.users[username].password !== password) {
      return { success: false, message: 'Contraseña incorrecta' };
    }

    this.currentUserId = username;
    this.saveData();
    return { success: true, message: 'Sesión iniciada' };
  }

  logoutUser() {
    this.currentUserId = null;
    this.saveData();
  }

  getCurrentUser() {
    if (!this.currentUserId) return null;
    return this.users[this.currentUserId];
  }

  isUserLoggedIn() {
    return this.currentUserId !== null && this.currentUserId in this.users;
  }

  // ==================== GESTIÓN DE CATEGORÍAS ====================

  getDefaultCategories() {
    return {
      ingresos: [
        'Salario',
        'Freelance',
        'Inversiones',
        'Bonificación',
        'Otros ingresos'
      ],
      gastos: [
        'Alimentación',
        'Transporte',
        'Vivienda',
        'Utilidades',
        'Entretenimiento',
        'Salud',
        'Educación',
        'Compras',
        'Otros gastos'
      ]
    };
  }

  /**
   * Añade una categoría personalizada
   * @param {string} tipo - 'ingresos' o 'gastos'
   * @param {string} categoria - Nombre de la categoría
   */
  addCategoria(tipo, categoria) {
    const user = this.getCurrentUser();
    if (!user) return { success: false, message: 'Usuario no autenticado' };

    if (user.categorias[tipo].includes(categoria)) {
      return { success: false, message: 'La categoría ya existe' };
    }

    user.categorias[tipo].push(categoria);
    this.saveData();
    return { success: true, message: 'Categoría añadida' };
  }

  getCategories(tipo) {
    const user = this.getCurrentUser();
    if (!user) return [];
    return user.categorias[tipo] || [];
  }

  // ==================== CRUD DE INGRESOS ====================

  /**
   * Añade un nuevo ingreso
   * @param {object} ingresoData - {monto, categoria, descripcion, fecha}
   */
  addIngreso(ingresoData) {
    const user = this.getCurrentUser();
    if (!user) return { success: false, message: 'Usuario no autenticado' };

    const { monto, categoria, descripcion, fecha } = ingresoData;

    if (!monto || monto <= 0) {
      return { success: false, message: 'El monto debe ser mayor a 0' };
    }

    const ingreso = {
      id: this.generateId(),
      monto: parseFloat(monto),
      categoria,
      descripcion: descripcion || '',
      fecha: fecha || new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString()
    };

    user.ingresos.push(ingreso);
    this.saveData();
    return { success: true, data: ingreso, message: 'Ingreso registrado' };
  }

  /**
   * Obtiene todos los ingresos del usuario actual
   */
  getIngresos() {
    const user = this.getCurrentUser();
    if (!user) return [];
    return user.ingresos;
  }

  /**
   * Actualiza un ingreso
   */
  updateIngreso(id, ingresoData) {
    const user = this.getCurrentUser();
    if (!user) return { success: false, message: 'Usuario no autenticado' };

    const index = user.ingresos.findIndex(i => i.id === id);
    if (index === -1) {
      return { success: false, message: 'Ingreso no encontrado' };
    }

    user.ingresos[index] = {
      ...user.ingresos[index],
      ...ingresoData,
      monto: parseFloat(ingresoData.monto)
    };

    this.saveData();
    return { success: true, data: user.ingresos[index], message: 'Ingreso actualizado' };
  }

  /**
   * Elimina un ingreso
   */
  deleteIngreso(id) {
    const user = this.getCurrentUser();
    if (!user) return { success: false, message: 'Usuario no autenticado' };

    const index = user.ingresos.findIndex(i => i.id === id);
    if (index === -1) {
      return { success: false, message: 'Ingreso no encontrado' };
    }

    user.ingresos.splice(index, 1);
    this.saveData();
    return { success: true, message: 'Ingreso eliminado' };
  }

  // ==================== CRUD DE GASTOS ====================

  /**
   * Añade un nuevo gasto
   */
  addGasto(gastoData) {
    const user = this.getCurrentUser();
    if (!user) return { success: false, message: 'Usuario no autenticado' };

    const { monto, categoria, descripcion, fecha } = gastoData;

    if (!monto || monto <= 0) {
      return { success: false, message: 'El monto debe ser mayor a 0' };
    }

    const gasto = {
      id: this.generateId(),
      monto: parseFloat(monto),
      categoria,
      descripcion: descripcion || '',
      fecha: fecha || new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString()
    };

    user.gastos.push(gasto);
    this.saveData();
    return { success: true, data: gasto, message: 'Gasto registrado' };
  }

  /**
   * Obtiene todos los gastos del usuario actual
   */
  getGastos() {
    const user = this.getCurrentUser();
    if (!user) return [];
    return user.gastos;
  }

  /**
   * Actualiza un gasto
   */
  updateGasto(id, gastoData) {
    const user = this.getCurrentUser();
    if (!user) return { success: false, message: 'Usuario no autenticado' };

    const index = user.gastos.findIndex(g => g.id === id);
    if (index === -1) {
      return { success: false, message: 'Gasto no encontrado' };
    }

    user.gastos[index] = {
      ...user.gastos[index],
      ...gastoData,
      monto: parseFloat(gastoData.monto)
    };

    this.saveData();
    return { success: true, data: user.gastos[index], message: 'Gasto actualizado' };
  }

  /**
   * Elimina un gasto
   */
  deleteGasto(id) {
    const user = this.getCurrentUser();
    if (!user) return { success: false, message: 'Usuario no autenticado' };

    const index = user.gastos.findIndex(g => g.id === id);
    if (index === -1) {
      return { success: false, message: 'Gasto no encontrado' };
    }

    user.gastos.splice(index, 1);
    this.saveData();
    return { success: true, message: 'Gasto eliminado' };
  }

  // ==================== CÁLCULOS FINANCIEROS ====================

  /**
   * Calcula el total de ingresos
   * @param {string} desde - Fecha inicial (opcional)
   * @param {string} hasta - Fecha final (opcional)
   */
  calculateTotalIngresos(desde, hasta) {
    const ingresos = this.getIngresos();
    return this.sumByDateRange(ingresos, desde, hasta);
  }

  /**
   * Calcula el total de gastos
   */
  calculateTotalGastos(desde, hasta) {
    const gastos = this.getGastos();
    return this.sumByDateRange(gastos, desde, hasta);
  }

  /**
   * Calcula el balance (ingresos - gastos)
   */
  calculateBalance(desde, hasta) {
    return this.calculateTotalIngresos(desde, hasta) - this.calculateTotalGastos(desde, hasta);
  }

  /**
   * Obtiene un resumen por categoría
   */
  getResumeByCategory(tipo) {
    const data = tipo === 'ingresos' ? this.getIngresos() : this.getGastos();
    const resume = {};

    data.forEach(item => {
      if (!resume[item.categoria]) {
        resume[item.categoria] = 0;
      }
      resume[item.categoria] += item.monto;
    });

    return Object.entries(resume)
      .map(([categoria, total]) => ({ categoria, total }))
      .sort((a, b) => b.total - a.total);
  }

  // ==================== FILTROS ====================

  /**
   * Filtra ingresos por fecha y categoría
   */
  filterIngresos(desde, hasta, categoria) {
    let filtered = this.getIngresos();

    if (desde) {
      filtered = filtered.filter(i => i.fecha >= desde);
    }
    if (hasta) {
      filtered = filtered.filter(i => i.fecha <= hasta);
    }
    if (categoria) {
      filtered = filtered.filter(i => i.categoria === categoria);
    }

    return filtered;
  }

  /**
   * Filtra gastos por fecha y categoría
   */
  filterGastos(desde, hasta, categoria) {
    let filtered = this.getGastos();

    if (desde) {
      filtered = filtered.filter(g => g.fecha >= desde);
    }
    if (hasta) {
      filtered = filtered.filter(g => g.fecha <= hasta);
    }
    if (categoria) {
      filtered = filtered.filter(g => g.categoria === categoria);
    }

    return filtered;
  }

  // ==================== UTILIDADES ====================

  generateId() {
    return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  sumByDateRange(data, desde, hasta) {
    return data
      .filter(item => {
        const itemDate = new Date(item.fecha);
        if (desde && itemDate < new Date(desde)) return false;
        if (hasta && itemDate > new Date(hasta)) return false;
        return true;
      })
      .reduce((sum, item) => sum + item.monto, 0);
  }

  formatCurrency(amount) {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'COP'
    }).format(amount);
  }

  parseDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('es-ES');
  }
}

// Exportar para uso global
if (typeof module !== 'undefined' && module.exports) {
  module.exports = DataModel;
}
