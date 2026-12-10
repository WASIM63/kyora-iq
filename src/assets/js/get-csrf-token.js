function getCsrfToken() {
  const meta = document.querySelector('meta[name="csrf-token"]');
  const token = meta?.getAttribute('content');

  if (!token) {
    throw new Error('Invalid CSRF token!');
  }
  console.log('CSRF Token:', token); // Log the token to the console for debugging
  return token;
}
