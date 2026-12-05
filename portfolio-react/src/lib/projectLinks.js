export function getProjectAnchor(title) {
  return `project-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')}`
}

export function getProjectPath(title) {
  return `/projects#${getProjectAnchor(title)}`
}
