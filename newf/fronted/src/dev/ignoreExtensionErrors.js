const EXTENSION_SOURCE_PATTERN = /^(chrome-extension|moz-extension|safari-web-extension):\/\//i;
const EXTENSION_ERROR_PATTERN =
  /(MetaMask|Failed to connect to MetaMask|chrome-extension:\/\/|moz-extension:\/\/|safari-web-extension:\/\/)/i;

const isExtensionRelatedText = (value) =>
  typeof value === 'string' &&
  (EXTENSION_SOURCE_PATTERN.test(value) || EXTENSION_ERROR_PATTERN.test(value));

const shouldIgnoreDevOverlayError = (event) => {
  const message = event?.message || event?.reason?.message || event?.error?.message || '';
  const filename = event?.filename || '';
  const source = event?.target?.src || event?.target?.href || '';
  const stack = event?.reason?.stack || event?.error?.stack || '';

  return [message, filename, source, stack].some(isExtensionRelatedText);
};

if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
  let warnedOnce = false;

  const suppressExtensionError = (event) => {
    if (!shouldIgnoreDevOverlayError(event)) {
      return;
    }

    event.preventDefault?.();
    event.stopImmediatePropagation?.();

    if (!warnedOnce) {
      warnedOnce = true;
      console.warn(
        'Ignored a browser-extension runtime error in development so the app can keep rendering.'
      );
    }
  };

  // Capture phase helps block the CRA overlay from reacting to extension-only noise.
  window.addEventListener('error', suppressExtensionError, true);
  window.addEventListener('unhandledrejection', suppressExtensionError, true);
}
