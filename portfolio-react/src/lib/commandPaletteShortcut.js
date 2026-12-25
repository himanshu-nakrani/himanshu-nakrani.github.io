export function shouldHandleCommandPaletteShortcut(event) {
  if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return false

  event.preventDefault()
  return document.body.dataset.modalOpen !== 'true' && !document.getElementById('mobile-nav-menu')
}
