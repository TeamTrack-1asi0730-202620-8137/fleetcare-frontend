const KNOWN_CODES = [
  'requiredFields',
  'vehicleNotInFleet',
  'vehicleNotFound',
  'targetRequired',
  'pastDate',
  'invalidTargetMileage',
  'targetBelowCurrentMileage',
  'invalidStatus',
  'futureDate',
  'invalidMileage',
  'invalidPart',
  'invalidCost',
  'costBelowParts',
  'tooLong',
  'planVehicleMismatch',
  'planAlreadyCompleted',
  'planNotFound',
  'partNotFound',
  'notFound'
]
/**
 * Translates an API failure into a maintenance.errors.* key.
 * The backend answers validation errors with { code, message }.
 */
export function maintenanceErrorCode(error) {
  const code = error?.response?.data?.code
  if (KNOWN_CODES.includes(code)) return code
  if (error?.response?.status === 404) return 'notFound'
  if (error?.response?.status === 403) return 'vehicleNotInFleet'
  return 'unexpected'
}
