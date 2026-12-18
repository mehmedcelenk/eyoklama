import '../styles/main.css';

if (location.pathname.replace(/\/$/, '') === '/demo') {
  const policy = document.createElement('meta');
  policy.httpEquiv = 'Content-Security-Policy';
  policy.content = "connect-src 'self'; script-src 'self'; frame-src 'self' blob:";
  document.head.append(policy);
  await import('./demo');
} else {
  const google = document.createElement('script');
  google.src = 'https://accounts.google.com/gsi/client';
  google.async = true;
  document.head.append(google);
  const { initApp } = await import('./bootstrap');
  initApp();
}

export {};
