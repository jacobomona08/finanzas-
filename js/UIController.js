/**
 * UIController.js
 * Controlador de la interfaz de usuario y eventos
 */

class UIController {
  constructor(dataModel) {
    this.dataModel = dataModel;
    this.currentEditId = null;
    this.currentEditType = null;
    this.init();
  }

  init() {
    this.cacheDOM();
    this.attachEventListeners();
    this.setupDateDefaults();
  }

  // ==================== CACHE DE ELEMENTOS DOM ====================

  cacheDOM() {
    // Pantallas
    this.authScreen = document.getElementById('authScreen');
    this.mainScreen = document.getElementById('mainScreen');

    // Tabs de autenticación
    this.loginTab = document.getElementById('loginTab');
    this.registerTab = document.getElementById('registerTab');
    this.loginForm = document.getElementById('loginForm');
    this.registerForm = document.getElementById('registerForm');

    // Inputs de login
    this.loginUsername = document.getElementById('loginUsername');
    this.loginPassword = document.getElementById('loginPassword');
    this.submitLogin = document.getElementById('submitLogin');
    this.loginMessage = document.getElementById('loginMessage');

    // Inputs de registro
    this.regUsername = document.getElementById('regUsername');
    this.regEmail = document.getElementById('regEmail');
    this.regPassword = document.getElementById('regPassword');
    this.submitRegister = document.getElementById('submitRegister');
    this.registerMessage = document.getElementById('registerMessage');

    // Dashboard
    this.userGreeting = document.getElementById('userGreeting');
    this.logoutBtn = document.getElementById('logoutBtn');
    this.totalIngresos = document.getElementById('totalIngresos');
    this.totalGastos = document.getElementById('totalGastos');
    this.balance = document.getElementById('balance');
    this.balanceCard = document.getElementById('balanceCard');

    // Filtros
    this.filterDesde = document.getElementById('filterDesde');
    this.filterHasta = document.getElementById('filterHasta');
    this.applyFilters = document.getElementById('applyFilters');
    this.clearFilters = document.getElementById('clearFilters');

    // Tabs de movimientos
    this.tabIngresos = document.getElementById('tabIngresos');
    this.tabGastos = document.getElementById('tabGastos');
    this.tabAnalisis = document.getElementById('tabAnalisis');
    this.ingresosTab = document.getElementById('ingresosTab');
    this.gastosTab = document.getElementById('gastosTab');
    this.analisisTab = document.getElementById('analisisTab');

    // Listas de movimientos
    this.ingresosList = document.getElementById('ingresosList');
    this.gastosList = document.getElementById('gastosList');
    this.ingresosByCategory = document.getElementById('ingresosByCategory');
    this.gastosByCategory = document.getElementById('gastosByCategory');

    // Modal
    this.movimientoModal = document.getElementById('movimientoModal');
    this.modalTitle = document.getElementById('modalTitle');
    this.tipoMovimiento = document.getElementById('tipoMovimiento');
    this.categoriaMovimiento = document.getElementById('categoriaMovimiento');
    this.montoMovimiento = document.getElementById('montoMovimiento');
    this.descripcionMovimiento = document.getElementById('descripcionMovimiento');
    this.fechaMovimiento = document.getElementById('fechaMovimiento');
    this.guardarMovimiento = document.getElementById('guardarMovimiento');
    this.cerrarModal = document.getElementById('cerrarModal');
    this.modalMessage = document.getElementById('modalMessage');
    this.openAddBtn = document.getElementById('openAddBtn');
  }

  // ==================== EVENT LISTENERS ====================

  attachEventListeners() {
    // Autenticación
    this.loginTab.addEventListener('click', () => this.switchAuthTab('login'));
    this.registerTab.addEventListener('click', () => this.switchAuthTab('register'));
    this.submitLogin.addEventListener('click', () => this.handleLogin());
    this.submitRegister.addEventListener('click', () => this.handleRegister());

    // Logout
    this.logoutBtn.addEventListener('click', () => this.handleLogout());

    // Filtros
    this.applyFilters.addEventListener('click', () => this.applyFiltersHandler());
    this.clearFilters.addEventListener('click', () => this.clearFiltersHandler());

    // Tabs de movimientos
    document.querySelectorAll('.movimiento-tab').forEach(tab => {
      tab.addEventListener('click', (e) => this.switchMovimientoTab(e.target.dataset.tab));
    });

    // Modal
    this.openAddBtn.addEventListener('click', () => this.openModal());
    this.cerrarModal.addEventListener('click', () => this.closeModal());
    this.guardarMovimiento.addEventListener('click', () => this.saveMovimiento());
    this.tipoMovimiento.addEventListener('change', () => this.updateCategorias());
    this.movimientoModal.addEventListener('click', (e) => {
      if (e.target === this.movimientoModal) this.closeModal();
    });

    // Enter para enviar formularios
    this.loginPassword.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.handleLogin();
    });
    this.regPassword.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.handleRegister();
    });
  }

  // ==================== AUTENTICACIÓN ====================

  switchAuthTab(tab) {
    const isLoginTab = tab === 'login';
    this.loginForm.classList.toggle('hidden', !isLoginTab);
    this.registerForm.classList.toggle('hidden', isLoginTab);
    this.loginTab.classList.toggle('active', isLoginTab);
    this.registerTab.classList.toggle('active', !isLoginTab);
  }

  handleLogin() {
    const username = this.loginUsername.value.trim();
    const password = this.loginPassword.value;

    const result = this.dataModel.loginUser(username, password);

    if (result.success) {
      this.loginMessage.textContent = '';
      this.showAuthScreen(false);
      this.initializeMainScreen();
    } else {
      this.showMessage(this.loginMessage, result.message, 'error');
    }
  }

  handleRegister() {
    const username = this.regUsername.value.trim();
    const email = this.regEmail.value.trim();
    const password = this.regPassword.value;

    const result = this.dataModel.registerUser(username, email, password);

    if (result.success) {
      this.showMessage(this.registerMessage, 'Registro exitoso. Puedes iniciar sesión ahora.', 'success');
      setTimeout(() => this.switchAuthTab('login'), 1500);
      this.regUsername.value = '';
      this.regEmail.value = '';
      this.regPassword.value = '';
    } else {
      this.showMessage(this.registerMessage, result.message, 'error');
    }
  }

  handleLogout() {
    if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
      this.dataModel.logoutUser();
      this.showAuthScreen(true);
      this.clearAuthForm();
    }
  }

  // ==================== GESTIÓN DE PANTALLAS ====================

  showAuthScreen(show) {
    this.authScreen.classList.toggle('hidden', !show);
    this.mainScreen.classList.toggle('hidden', show);
  }

  initializeMainScreen() {
    const user = this.dataModel.getCurrentUser();
    this.userGreeting.textContent = `¡Hola, ${user.username}! 👋`;
    this.updateDashboard();
    this.renderMovimientos();
  }

  // ==================== DASHBOARD ====================

  updateDashboard() {
    const desde = this.filterDesde.value;
    const hasta = this.filterHasta.value;

    const totalIngresos = this.dataModel.calculateTotalIngresos(desde, hasta);
    const totalGastos = this.dataModel.calculateTotalGastos(desde, hasta);
    const balance = this.dataModel.calculateBalance(desde, hasta);

    this.totalIngresos.textContent = this.formatCurrency(totalIngresos);
    this.totalGastos.textContent = this.formatCurrency(totalGastos);
    this.balance.textContent = this.formatCurrency(balance);

    // Cambiar color del balance según sea positivo o negativo
    this.balanceCard.classList.remove('from-green-50', 'to-green-100', 'border-green-500');
    this.balanceCard.classList.remove('from-red-50', 'to-red-100', 'border-red-500');
    
    if (balance >= 0) {
      this.balanceCard.classList.add('from-green-50', 'to-green-100', 'border-green-500');
      this.balance.classList.remove('text-red-600');
      this.balance.classList.add('text-green-600');
    } else {
      this.balanceCard.classList.add('from-red-50', 'to-red-100', 'border-red-500');
      this.balance.classList.remove('text-green-600');
      this.balance.classList.add('text-red-600');
    }
  }

  // ==================== GESTIÓN DE MOVIMIENTOS ====================

  renderMovimientos() {
    const desde = this.filterDesde.value;
    const hasta = this.filterHasta.value;

    const ingresos = desde || hasta
      ? this.dataModel.filterIngresos(desde, hasta, null)
      : this.dataModel.getIngresos();

    const gastos = desde || hasta
      ? this.dataModel.filterGastos(desde, hasta, null)
      : this.dataModel.getGastos();

    this.renderIngresos(ingresos);
    this.renderGastos(gastos);
    this.renderAnalisis();
  }

  renderIngresos(ingresos) {
    if (!ingresos || ingresos.length === 0) {
      this.ingresosList.innerHTML = '<p class="p-6 text-gray-500 text-center">Sin ingresos registrados</p>';
      return;
    }

    this.ingresosList.innerHTML = ingresos.map(ingreso => `
      <div class="movimiento-item ingreso">
        <div class="movimiento-info">
          <h4>${this.escapeHtml(ingreso.categoria)}</h4>
          <p>${this.escapeHtml(ingreso.descripcion) || 'Sin descripción'}</p>
          <p class="text-xs text-gray-400">${this.formatDate(ingreso.fecha)}</p>
        </div>
        <div class="flex items-center gap-4">
          <div class="movimiento-monto ingreso">+${this.formatCurrency(ingreso.monto)}</div>
          <div class="movimiento-actions">
            <button class="btn-edit" onclick="uiController.editMovimiento('ingreso', '${ingreso.id}')">
              <i class="fas fa-edit"></i>
            </button>
            <button class="btn-delete" onclick="uiController.deleteMovimiento('ingreso', '${ingreso.id}')">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      </div>
    `).join('');
  }

  renderGastos(gastos) {
    if (!gastos || gastos.length === 0) {
      this.gastosList.innerHTML = '<p class="p-6 text-gray-500 text-center">Sin gastos registrados</p>';
      return;
    }

    this.gastosList.innerHTML = gastos.map(gasto => `
      <div class="movimiento-item gasto">
        <div class="movimiento-info">
          <h4>${this.escapeHtml(gasto.categoria)}</h4>
          <p>${this.escapeHtml(gasto.descripcion) || 'Sin descripción'}</p>
          <p class="text-xs text-gray-400">${this.formatDate(gasto.fecha)}</p>
        </div>
        <div class="flex items-center gap-4">
          <div class="movimiento-monto gasto">-${this.formatCurrency(gasto.monto)}</div>
          <div class="movimiento-actions">
            <button class="btn-edit" onclick="uiController.editMovimiento('gasto', '${gasto.id}')">
              <i class="fas fa-edit"></i>
            </button>
            <button class="btn-delete" onclick="uiController.deleteMovimiento('gasto', '${gasto.id}')">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      </div>
    `).join('');
  }

  renderAnalisis() {
    const ingresosByCategory = this.dataModel.getResumeByCategory('ingresos');
    const gastosByCategory = this.dataModel.getResumeByCategory('gastos');

    this.ingresosByCategory.innerHTML = this.renderCategoryReport(ingresosByCategory, 'ingreso');
    this.gastosByCategory.innerHTML = this.renderCategoryReport(gastosByCategory, 'gasto');
  }

  renderCategoryReport(categories, type) {
    if (!categories || categories.length === 0) {
      return '<p class="text-gray-500 text-center">Sin datos</p>';
    }

    const total = categories.reduce((sum, cat) => sum + cat.total, 0);

    return categories.map(cat => {
      const percentage = ((cat.total / total) * 100).toFixed(1);
      const color = type === 'ingreso' ? 'bg-green-500' : 'bg-red-500';

      return `
        <div class="category-item">
          <div>
            <div class="category-item-name">${this.escapeHtml(cat.categoria)}</div>
            <div class="category-bar">
              <div class="category-bar-fill ${color}" style="width: ${percentage}%"></div>
            </div>
          </div>
          <div class="category-item-amount">${this.formatCurrency(cat.total)}</div>
        </div>
      `;
    }).join('');
  }

  // ==================== MODAL ====================

  openModal(tipo = 'ingreso', id = null) {
    this.currentEditId = id;
    this.currentEditType = tipo;
    this.tipoMovimiento.value = tipo;
    this.updateCategorias();

    if (id) {
      // Modo edición
      const movimiento = this.getMovimientoById(tipo, id);
      if (movimiento) {
        this.modalTitle.textContent = `Editar ${tipo === 'ingreso' ? 'Ingreso' : 'Gasto'}`;
        this.tipoMovimiento.value = tipo;
        this.montoMovimiento.value = movimiento.monto;
        this.descripcionMovimiento.value = movimiento.descripcion;
        this.fechaMovimiento.value = movimiento.fecha;
        this.categoriaMovimiento.value = movimiento.categoria;
      }
    } else {
      // Modo creación
      this.modalTitle.textContent = 'Nuevo Movimiento';
      this.montoMovimiento.value = '';
      this.descripcionMovimiento.value = '';
      this.fechaMovimiento.value = new Date().toISOString().split('T')[0];
      this.categoriaMovimiento.value = '';
    }

    this.modalMessage.classList.add('hidden');
    this.movimientoModal.classList.remove('hidden');
  }

  closeModal() {
    this.movimientoModal.classList.add('hidden');
    this.currentEditId = null;
    this.currentEditType = null;
  }

  updateCategorias() {
    const tipoSingular = this.tipoMovimiento.value; // 'ingreso' o 'gasto'
    const tipoPlural = tipoSingular === 'ingreso' ? 'ingresos' : 'gastos'; // Convertir a plural para DataModel
    const categorias = this.dataModel.getCategories(tipoPlural);
    
    // Crear opciones: opción vacía + categorías existentes + opción de personalizada
    let options = '<option value="">-- Selecciona una categoría (opcional) --</option>';
    
    if (categorias && categorias.length > 0) {
      options += categorias.map(cat => `
        <option value="${cat}">${this.escapeHtml(cat)}</option>
      `).join('');
    } else {
      // Si no hay categorías, crear las predeterminadas
      const defaultCats = tipoSingular === 'ingreso' 
        ? ['Salario', 'Freelance', 'Inversiones', 'Bonificación', 'Otros ingresos']
        : ['Alimentación', 'Transporte', 'Vivienda', 'Utilidades', 'Entretenimiento', 'Salud', 'Educación', 'Compras', 'Otros gastos'];
      
      defaultCats.forEach(cat => {
        this.dataModel.addCategoria(tipoPlural, cat);
      });
      
      options += defaultCats.map(cat => `
        <option value="${cat}">${this.escapeHtml(cat)}</option>
      `).join('');
    }
    
    options += '<option value="__nueva__">+ Crear nueva categoría...</option>';
    this.categoriaMovimiento.innerHTML = options;
  }

  saveMovimiento() {
    const tipo = this.tipoMovimiento.value; // 'ingreso' o 'gasto'
    const tipoPlural = tipo === 'ingreso' ? 'ingresos' : 'gastos'; // Convertir a plural para DataModel
    let categoria = this.categoriaMovimiento.value;
    const monto = this.montoMovimiento.value;
    const descripcion = this.descripcionMovimiento.value;
    const fecha = this.fechaMovimiento.value;

    // Validar campos obligatorios
    if (!monto || !fecha) {
      this.showMessage(this.modalMessage, 'Por favor completa el monto y la fecha', 'error');
      return;
    }

    // Manejar creación de nueva categoría
    if (categoria === '__nueva__') {
      const newCat = prompt(`Ingresa una nueva categoría para ${tipo}:`);
      if (!newCat || !newCat.trim()) {
        this.showMessage(this.modalMessage, 'Cancelado. Selecciona una categoría existente o crea una nueva.', 'warning');
        return;
      }
      categoria = newCat.trim();
      const result = this.dataModel.addCategoria(tipoPlural, categoria);
      if (!result.success) {
        this.showMessage(this.modalMessage, result.message, 'error');
        return;
      }
      this.updateCategorias();
    }

    // Si no hay categoría seleccionada, usar genérica
    if (!categoria) {
      categoria = tipo === 'ingreso' ? 'Otros ingresos' : 'Otros gastos';
    }

    const movimientoData = { monto, categoria, descripcion, fecha };

    let result;
    if (this.currentEditId) {
      // Editar
      result = tipo === 'ingreso'
        ? this.dataModel.updateIngreso(this.currentEditId, movimientoData)
        : this.dataModel.updateGasto(this.currentEditId, movimientoData);
    } else {
      // Crear
      result = tipo === 'ingreso'
        ? this.dataModel.addIngreso(movimientoData)
        : this.dataModel.addGasto(movimientoData);
    }

    if (result.success) {
      this.showMessage(this.modalMessage, result.message, 'success');
      setTimeout(() => {
        this.closeModal();
        this.updateDashboard();
        this.renderMovimientos();
      }, 500);
    } else {
      this.showMessage(this.modalMessage, result.message, 'error');
    }
  }

  editMovimiento(tipo, id) {
    this.openModal(tipo, id);
  }

  deleteMovimiento(tipo, id) {
    if (!confirm(`¿Estás seguro de que deseas eliminar este ${tipo}?`)) return;

    const result = tipo === 'ingreso'
      ? this.dataModel.deleteIngreso(id)
      : this.dataModel.deleteGasto(id);

    if (result.success) {
      this.updateDashboard();
      this.renderMovimientos();
      this.showNotification(result.message, 'success');
    }
  }

  getMovimientoById(tipo, id) {
    if (tipo === 'ingreso') {
      return this.dataModel.getIngresos().find(i => i.id === id);
    } else {
      return this.dataModel.getGastos().find(g => g.id === id);
    }
  }

  // ==================== TABS ====================

  switchMovimientoTab(tab) {
    document.querySelectorAll('.movimiento-tab').forEach(t => {
      t.classList.remove('active');
    });
    document.querySelectorAll('.movimiento-content').forEach(c => {
      c.classList.add('hidden');
    });

    document.querySelector(`#tab${tab.charAt(0).toUpperCase() + tab.slice(1)}`).classList.add('active');
    document.getElementById(`${tab}Tab`).classList.remove('hidden');
  }

  // ==================== FILTROS ====================

  applyFiltersHandler() {
    this.updateDashboard();
    this.renderMovimientos();
  }

  clearFiltersHandler() {
    this.filterDesde.value = '';
    this.filterHasta.value = '';
    this.updateDashboard();
    this.renderMovimientos();
  }

  // ==================== UTILIDADES ====================

  showMessage(element, message, type = 'info') {
    element.textContent = message;
    element.className = `message ${type}`;
    element.classList.remove('hidden');
  }

  showNotification(message, type = 'info') {
    // Crear notificación temporal
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 message ${type} z-50 animate-slide-in-right`;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
      notification.remove();
    }, 3000);
  }

  formatCurrency(amount) {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  }

  formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  setupDateDefaults() {
    const today = new Date().toISOString().split('T')[0];
    this.fechaMovimiento.value = today;
  }

  clearAuthForm() {
    this.loginUsername.value = '';
    this.loginPassword.value = '';
    this.regUsername.value = '';
    this.regEmail.value = '';
    this.regPassword.value = '';
    this.loginMessage.classList.add('hidden');
    this.registerMessage.classList.add('hidden');
  }
}

// Crear instancia global para poder acceder desde HTML
let uiController;
