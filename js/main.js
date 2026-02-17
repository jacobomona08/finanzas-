/**
 * main.js
 * Punto de entrada de la aplicación
 */

// Inicialización cuando el DOM está listo
document.addEventListener('DOMContentLoaded', function() {
  // Crear instancia del modelo de datos
  const dataModel = new DataModel();

  // Crear instancia del controlador de UI
  uiController = new UIController(dataModel);

  // Verificar si hay usuario ya autenticado
  if (dataModel.isUserLoggedIn()) {
    uiController.showAuthScreen(false);
    uiController.initializeMainScreen();
  } else {
    uiController.showAuthScreen(true);
    // Por defecto, mostrar pestaña de login
    uiController.switchAuthTab('login');
  }

  console.log('✅ Aplicación de Finanzas Personales Iniciada');
});

// Ventanas emergentes de ayuda (opcional)
if (!window.location.hash.includes('skip-tour')) {
  window.addEventListener('load', function() {
    setTimeout(() => {
      if (!localStorage.getItem('finanzas_tour_shown')) {
        showWelcomeTour();
        localStorage.setItem('finanzas_tour_shown', 'true');
      }
    }, 500);
  });
}

function showWelcomeTour() {
  console.log('Bienvenido a FinanzasApp. Esta es tu primera vez usando la aplicación.');
}
