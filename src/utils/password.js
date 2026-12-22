// Вимоги сервера до нового пароля. На вхід не поширюються: старі паролі чинні.
export const isStrongPassword = (value) =>
  value.length >= 6 && /[A-Z]/.test(value) && /[a-z]/.test(value) && /[0-9]/.test(value);
