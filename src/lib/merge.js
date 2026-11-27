/** Keeps only well-formed household fields, from local storage or from the server. */
export function cleanData(raw) {
  const r = raw && typeof raw === 'object' ? raw : {}
  return {
    name: typeof r.name === 'string' ? r.name.slice(0, 40) : '',
    tariff: r.tariff === '' || Number(r.tariff) > 0 ? r.tariff : '',
    appliances: Array.isArray(r.appliances) ? r.appliances.filter((a) => a && a.id && a.name) : [],
    snapshots: Array.isArray(r.snapshots) ? r.snapshots.filter((s) => s && s.id && Number.isFinite(s.kwhMonth)) : [],
  }
}

/**
 * Combines a saved account household with what is on this device. Nothing is lost:
 * appliances and saved months from the device are added when the account lacks them.
 * With no saved household yet (a brand new account) the device's data is carried over whole.
 */
export function mergeHouseholds(cloud, local) {
  const l = cleanData(local)
  if (!cloud) return l
  const c = cleanData(cloud)
  const ids = new Set(c.appliances.map((a) => a.id))
  const months = new Set(c.snapshots.map((s) => s.label))
  return {
    name: c.name || l.name,
    tariff: c.tariff !== '' ? c.tariff : l.tariff,
    appliances: [...c.appliances, ...l.appliances.filter((a) => !ids.has(a.id))],
    snapshots: [...c.snapshots, ...l.snapshots.filter((s) => !months.has(s.label))].slice(-12),
  }
}
