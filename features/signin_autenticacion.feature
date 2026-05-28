# language: es
# Historia: AUTH-XXX
#
# Test data: ver fixtures/auth/users.json (precargada vía catálogo; no se crea en runtime)
# Códigos: AUTH_001, AUTH_002, AUTH_003, AUTH_500

@auth @login
Característica: Autenticación - Sign In
  Como usuario registrado
  Quiero autenticarme en la aplicación
  Para acceder a funcionalidades protegidas del sistema

  Antecedentes:
    Dado que no tengo una sesión activa
    Y que estoy en la pantalla de login
    Y los campos "username/email" y "password" están vacíos

  @smoke @critical
  Escenario: TC-LOGIN-001 - Login exitoso con credenciales válidas
    Dado que existe un usuario activo con email "usuario@example.com" y contraseña "Password123!"
    Cuando ingreso el email "usuario@example.com"
    Y ingreso la contraseña "Password123!"
    Y envío el formulario de login
    Entonces el sistema valida las credenciales correctamente
    Y se crea una sesión válida con un token de autenticación
    Y recibo los datos del usuario autenticado (id, email, rol)
    Y soy redirigido automáticamente al home

  @regression
  Escenario: TC-LOGIN-002 - Credenciales inválidas
    Dado que existe un usuario activo con email "usuario@example.com" y contraseña "Password123!"
    Cuando ingreso el email "usuario@example.com"
    Y ingreso la contraseña incorrecta "PasswordIncorrecto"
    Y envío el formulario de login
    Entonces el sistema rechaza las credenciales
    Y se muestra el mensaje de error "AUTH_001: Invalid credentials"
    Y permanezco en la pantalla de login
    Y no se crea ninguna sesión

  @regression @validation
  Escenario: TC-LOGIN-003 - Campo username/email vacio
    Cuando dejo vacío el campo "username/email"
    Y ingreso la contraseña "Password123!"
    Y envío el formulario de login
    Entonces el sistema bloquea la acción
    Y se muestra el mensaje de error "AUTH_002: Missing fields"
    Y permanezco en la pantalla de login

  @regression @validation
  Escenario: TC-LOGIN-004 - Campo password vacío
    Cuando ingreso el email "usuario@example.com"
    Y dejo vacío el campo "password"
    Y envío el formulario de login
    Entonces el sistema bloquea la acción
    Y se muestra el mensaje de error "AUTH_002: Missing fields"
    Y permanezco en la pantalla de login

  @regression @validation
  Escenario: TC-LOGIN-005 - Ambos campos vacíos
    Cuando dejo vacío el campo "username/email"
    Y dejo vacío el campo "password"
    Y envío el formulario de login
    Entonces el sistema bloquea la acción
    Y se muestra el mensaje de error "AUTH_002: Missing fields"
    Y permanezco en la pantalla de login

  @regression @session
  Escenario: TC-LOGIN-006 - Login exitoso con Remember Me activado
    Dado que existe un usuario activo con email "usuario@example.com" y contraseña "Password123!"
    Cuando ingreso el email "usuario@example.com"
    Y ingreso la contraseña "Password123!"
    Y activo la opción "Remember Me"
    Y envío el formulario de login
    Entonces el sistema valida las credenciales correctamente
    Y se crea una sesión persistente con cookie de larga duración
    Y la sesión se mantiene activa al reabrir el navegador
    Y soy redirigido automáticamente al home

  @regression @session
  Escenario: TC-LOGIN-007 - Login exitoso sin Remember Me activado
    Dado que existe un usuario activo con email "usuario@example.com" y contraseña "Password123!"
    Cuando ingreso el email "usuario@example.com"
    Y ingreso la contraseña "Password123!"
    Y desactivo la opción "Remember Me"
    Y envío el formulario de login
    Entonces el sistema valida las credenciales correctamente
    Y se crea una sesión temporal de tipo "session cookie"
    Y la sesión expira al cerrar el navegador
    Y soy redirigido automáticamente al home

  @regression @critical
  Escenario: TC-LOGIN-008 - Cuenta bloqueada
    Dado que existe un usuario con email "usuario_bloqueado@example.com" y contraseña "Password123!"
    Y que dicho usuario tiene la cuenta en estado "bloqueado"
    Cuando ingreso el email "usuario_bloqueado@example.com"
    Y ingreso la contraseña "Password123!"
    Y envío el formulario de login
    Entonces el sistema detecta la cuenta bloqueada
    Y se muestra el mensaje de error "AUTH_003: Account locked"
    Y permanezco en la pantalla de login
    Y no se crea ninguna sesión

  @regression @backend
  Escenario: TC-LOGIN-009 - Error interno del servidor
    Dado que existe un usuario activo con email "usuario@example.com" y contraseña "Password123!"
    Y que el backend de autenticación está respondiendo con un error 500
    Cuando ingreso el email "usuario@example.com"
    Y ingreso la contraseña "Password123!"
    Y envío el formulario de login
    Entonces se muestra el mensaje de error "AUTH_500: Internal error"
    Y permanezco en la pantalla de login
    Y el error queda registrado en los logs del servidor

  @rnf @security @ui
  Escenario: TC-RNF-001 - Validación visual de password enmascarado
    Cuando ingreso la contraseña "Password123!" en el campo "password"
    Entonces el campo "password" es de tipo "password"
    Y se muestran puntos o asteriscos en lugar del texto real
    Y la contraseña no es visible en pantalla

  @regression @data-driven
  Esquema del escenario: TC-LOGIN-010 - Credenciales inválidas (variaciones)
    Dado que <precondicion>
    Cuando ingreso el email "<usuario>"
    Y ingreso la contraseña "<password>"
    Y envío el formulario de login
    Entonces el sistema rechaza las credenciales
    Y se muestra el mensaje de error "AUTH_001: Invalid credentials"
    Y permanezco en la pantalla de login
    Y no se crea ninguna sesión

    Ejemplos:
      | usuario                | password       | precondicion                                                                          |
      | inexistente@test.com   | Password123!   | el email "inexistente@test.com" no está registrado en el sistema                      |
      | usuario@example.com    | WrongPassword  | existe un usuario activo con email "usuario@example.com" y contraseña "Password123!" |
      | admin@test.com         | 12345          | existe un usuario activo con email "admin@test.com" y contraseña "AdminPass456!"      |
