export function getErrorMessage(err) {
  if (!err.response) return 'Server bilan aloqa yo‘q. Backend ishlab turibdimi?'
  const { data, status } = err.response
  if (data?.detail) return data.detail
  if (!data || typeof data === 'string') return `Server xatosi (${status})`
  return Object.entries(data).map(([k, v]) => `${k}: ${[].concat(v).join(' ')}`).join('\n')
}
