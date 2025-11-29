// ================================
// CONFIGURACIÓN Y CONSTANTES
// ================================

const CONFIG = {
    REDIRECT_URL: 'index.html',  // Cambiado a archivo HTML directo
    ERROR_DURATION: 3000,
    // Usuarios de prueba (DEMO - Remover en producción)
    DEMO_USERS: {
        'admin': 'admin',
        'usuario': '1234'
    }
};

// ================================
// ELEMENTOS DEL DOM
// ================================

const elements = {
    form: document.getElementById('loginForm'),
    username: document.getElementById('username'),
    password: document.getElementById('password'),
    errorMessage: document.getElementById('errorMessage'),
    errorText: document.getElementById('errorText')
};

// ================================
// FUNCIONES PRINCIPALES
// ================================

/**
 * Muestra un mensaje de error al usuario
 * @param {string} message - Mensaje de error a mostrar
 */
function mostrarError(message) {
    elements.errorText.textContent = message;
    elements.errorMessage.classList.remove('hidden');
    elements.errorMessage.classList.add('animate-shake');
    
    setTimeout(() => {
        elements.errorMessage.classList.remove('animate-shake');
    }, 500);
    
    setTimeout(() => {
        ocultarError();
    }, CONFIG.ERROR_DURATION);
}

/**
 * Oculta el mensaje de error
 */
function ocultarError() {
    elements.errorMessage.classList.add('hidden');
}

/**
 * Valida los campos del formulario
 * @returns {boolean} - True si los campos son válidos
 */
function validarCampos() {
    const username = elements.username.value.trim();
    const password = elements.password.value.trim();
    
    if (!username) {
        mostrarError('Por favor, ingresa tu usuario');
        elements.username.focus();
        return false;
    }
    
    if (!password) {
        mostrarError('Por favor, ingresa tu contraseña');
        elements.password.focus();
        return false;
    }
    
    if (username.length < 3) {
        mostrarError('El usuario debe tener al menos 3 caracteres');
        elements.username.focus();
        return false;
    }
    
    if (password.length < 4) {
        mostrarError('La contraseña debe tener al menos 4 caracteres');
        elements.password.focus();
        return false;
    }
    
    return true;
}

/**
 * Realiza el proceso de login (VERSIÓN DEMO)
 * @param {Object} credentials - Credenciales del usuario
 */
function realizarLoginDemo(credentials) {
    const { username, password } = credentials;
    
    // Verificar credenciales en modo DEMO
    if (CONFIG.DEMO_USERS[username] && CONFIG.DEMO_USERS[username] === password) {
        const userData = {
            username: username,
            nombre: username === 'admin' ? 'Administrador' : 'Usuario Demo',
            email: `${username}@sistema.com`,
            role: username === 'admin' ? 'admin' : 'user'
        };
        
        manejarLoginExitoso({ 
            success: true, 
            token: 'demo_token_' + Date.now(),
            user: userData
        });
    } else {
        mostrarError('Usuario o contraseña incorrectos');
    }
}

/**
 * Realiza el proceso de login con API
 * @param {Object} credentials - Credenciales del usuario
 */
async function realizarLoginAPI(credentials) {
    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(credentials)
        });
        
        const data = await response.json();
        
        if (response.ok && data.success) {
            manejarLoginExitoso(data);
        } else {
            mostrarError(data.message || 'Usuario o contraseña incorrectos');
        }
    } catch (error) {
        console.error('Error en el login:', error);
        
        // Si falla la API, intentar con modo DEMO
        console.warn('⚠️ API no disponible, usando modo DEMO');
        mostrarError('API no disponible. Usando modo demo: admin/admin o usuario/1234');
        
        // Esperar un momento y luego intentar con DEMO
        setTimeout(() => {
            realizarLoginDemo(credentials);
        }, 2000);
    }
}

/**
 * Maneja el login exitoso
 * @param {Object} data - Datos de respuesta del servidor
 */
function manejarLoginExitoso(data) {
    // Guardar token o información de sesión
    if (data.token) {
        localStorage.setItem('authToken', data.token);
    }
    
    if (data.user) {
        localStorage.setItem('userData', JSON.stringify(data.user));
    }
    
    // Mostrar mensaje de éxito antes de redirigir
    mostrarMensajeExito();
    
    // Redirigir después de un breve delay
    setTimeout(() => {
        window.location.href = CONFIG.REDIRECT_URL;
    }, 1000);
}

/**
 * Muestra mensaje de éxito temporal
 */
function mostrarMensajeExito() {
    const successMessage = document.createElement('div');
    successMessage.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-4 rounded-xl shadow-lg flex items-center gap-3 animate-fadeInUp z-50';
    successMessage.innerHTML = `
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
        </svg>
        <span class="font-semibold">¡Ingreso exitoso!</span>
    `;
    document.body.appendChild(successMessage);
    
    setTimeout(() => {
        successMessage.remove();
    }, 2000);
}

/**
 * Agrega efectos visuales a los inputs
 */
function agregarEfectosInputs() {
    [elements.username, elements.password].forEach(input => {
        input.addEventListener('focus', () => {
            ocultarError();
        });
        
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                elements.form.dispatchEvent(new Event('submit'));
            }
        });
    });
}

// ================================
// EVENT LISTENERS
// ================================

/**
 * Maneja el envío del formulario
 */
elements.form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Ocultar errores previos
    ocultarError();
    
    // Validar campos
    if (!validarCampos()) {
        return;
    }
    
    // Deshabilitar botón mientras se procesa
    const submitBtn = elements.form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
        <span class="flex items-center justify-center gap-2">
            <svg class="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Iniciando sesión...
        </span>
    `;
    
    // Obtener credenciales
    const credentials = {
        username: elements.username.value.trim(),
        password: elements.password.value.trim()
    };
    
    // Intentar login con API primero, luego DEMO si falla
    await realizarLoginAPI(credentials);
    
    // Rehabilitar botón
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;
});

// ================================
// INICIALIZACIÓN
// ================================

document.addEventListener('DOMContentLoaded', () => {
    // LIMPIAR cualquier sesión previa al cargar el login
    // Esto asegura que siempre se pida usuario y contraseña
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    sessionStorage.clear();
    
    console.log('🔐 Sesión limpiada - Debes iniciar sesión');
    
    // Agregar efectos a los inputs
    agregarEfectosInputs();
    
    // Focus automático en el campo de usuario
    elements.username.focus();
    
    // Mostrar mensaje informativo en consola
    console.log('🔐 Sistema de Login Iniciado');
    console.log('📝 Modo DEMO activo:');
    console.log('   Usuario: admin / Contraseña: admin');
    console.log('   Usuario: usuario / Contraseña: 1234');
});

