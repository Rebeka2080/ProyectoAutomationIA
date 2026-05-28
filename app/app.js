(function () {
  'use strict';

  const ERROR_MESSAGES = {
    AUTH_001: 'AUTH_001: Invalid credentials',
    AUTH_002: 'AUTH_002: Missing fields',
    AUTH_003: 'AUTH_003: Account locked',
    AUTH_500: 'AUTH_500: Internal error',
  };

  const form = document.getElementById('login-form');
  const emailInput = document.querySelector('[data-testid="login-email"]');
  const passwordInput = document.querySelector('[data-testid="login-password"]');
  const rememberInput = document.querySelector('[data-testid="login-remember"]');
  const submitBtn = document.querySelector('[data-testid="login-submit"]');
  const errorBox = document.querySelector('[data-testid="error-message"]');

  if (!form) return;

  function showError(message) {
    if (!errorBox) return;
    errorBox.textContent = message;
    errorBox.hidden = false;
  }

  function clearError() {
    if (!errorBox) return;
    errorBox.textContent = '';
    errorBox.hidden = true;
  }

  function setRememberCookie(token, remember) {
    if (remember) {
      const thirtyDays = 30 * 24 * 60 * 60;
      document.cookie = 'auth_token=' + token + '; Max-Age=' + thirtyDays + '; path=/';
      localStorage.setItem('auth_token', token);
    } else {
      document.cookie = 'auth_token=' + token + '; path=/';
      sessionStorage.setItem('auth_token', token);
    }
  }

  function persistUserData(userData, remember) {
    const serialized = JSON.stringify(userData);
    if (remember) {
      localStorage.setItem('userData', serialized);
    } else {
      sessionStorage.setItem('userData', serialized);
    }
  }

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    clearError();

    const email = (emailInput.value || '').trim();
    const password = passwordInput.value || '';
    const rememberMe = Boolean(rememberInput.checked);

    if (!email || !password) {
      showError(ERROR_MESSAGES.AUTH_002);
      return;
    }

    submitBtn.disabled = true;

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, password: password, rememberMe: rememberMe }),
      });

      let payload = null;
      try {
        payload = await response.json();
      } catch (_) {
        payload = null;
      }

      if (response.ok && payload && payload.token) {
        setRememberCookie(payload.token, rememberMe);
        if (payload.userData) persistUserData(payload.userData, rememberMe);
        const redirectUrl = payload.redirectUrl || '/home.html';
        window.location.href = redirectUrl;
        return;
      }

      const errorCode = (payload && payload.code) || 'AUTH_500';
      const errorMessage = ERROR_MESSAGES[errorCode] || ERROR_MESSAGES.AUTH_500;
      showError(errorMessage);
    } catch (_err) {
      showError(ERROR_MESSAGES.AUTH_500);
    } finally {
      submitBtn.disabled = false;
    }
  });

  [emailInput, passwordInput].forEach(function (input) {
    if (!input) return;
    input.addEventListener('input', clearError);
  });
})();
