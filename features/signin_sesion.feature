# language: es
# Historia: SESSION-XXX
#
# Test data: fixtures/auth/users.json → user_active
# Rutas: /login (/) , /home.html
# Guard de sesión en home.html (auth_token + userData)

@session @auth @home
Característica: Sesión post-login y cierre de sesión
  Como usuario autenticado
  Quiero acceder al home y cerrar sesión de forma segura
  Para usar funcionalidades protegidas y salir del sistema cuando termine

  @smoke @regression @critical
  Escenario: TC-SESSION-001 - Home muestra datos del usuario tras login exitoso
    Dado que no tengo una sesión activa
    Y que existe un usuario activo con email "usuario@example.com" y contraseña "Password123!"
    Y que estoy en la pantalla de login
    Cuando ingreso el email "usuario@example.com"
    Y ingreso la contraseña "Password123!"
    Y envío el formulario de login
    Entonces el sistema valida las credenciales correctamente
    Y soy redirigido automáticamente al home
    Y veo la información del usuario autenticado en el home
    Y el mensaje de bienvenida del home está visible

  @smoke @regression @critical
  Escenario: TC-SESSION-002 - Acceso directo a home sin sesión redirige a login
    Dado que no tengo una sesión activa
    Cuando accedo directamente a la pantalla home
    Entonces soy redirigido a la pantalla de login
    Y no se crea ninguna sesión

  @smoke @regression @critical
  Escenario: TC-SESSION-003 - Logout desde home limpia sesión y redirige a login
    Dado que estoy autenticado en el sistema con el usuario activo
    Cuando cierro sesión desde el home
    Entonces soy redirigido a la pantalla de login
    Y no se crea ninguna sesión

  @regression @critical
  Escenario: TC-SESSION-004 - Tras logout no se puede usar home como autenticado
    Dado que estoy autenticado en el sistema con el usuario activo
    Cuando cierro sesión desde el home
    Y accedo directamente a la pantalla home
    Entonces soy redirigido a la pantalla de login
    Y no puedo acceder al home como usuario autenticado

  @regression
  Escenario: TC-SESSION-005 - Recarga de home con sesión activa mantiene datos del usuario
    Dado que estoy autenticado en el sistema con el usuario activo
    Cuando recargo la pantalla home
    Entonces permanezco autenticado en el home
    Y veo la información del usuario autenticado en el home
