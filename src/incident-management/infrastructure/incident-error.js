export function incidentErrorKey(error){
    const code = error?.response?.data?.code
    return code ? `incident.errors.${code}` : 'incident.errors.unexpected'
}