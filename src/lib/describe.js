/** Human-readable power and hours for an appliance row, in the given language. */
export const describePower = (a, t) =>
  ({ watts: `${a.watts} W`, kwhDay: `${a.kwh} ${t('u.kwhDay')}`, kwhCycle: `${a.kwh} ${t('in.kwhCycle')}`, kwhMonth: `${a.kwh} ${t('in.kwhMonth')}` })[a.input]

export const describeHours = (a, t) =>
  a.input === 'watts' ? t('u.h', { n: a.hours }) : a.input === 'kwhCycle' ? t('u.perWeek', { n: a.cyclesPerWeek }) : t('u.known')
