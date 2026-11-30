export const DASHBOARD_RANGES = [7, 30, 90];
const DEFAULT_RANGE = 30;

/** Days covered by the overview: 7, 30 or 90 from `?range=`, otherwise 30. */
export function parseDashboardRange( searchParams ) {
  const range = Number.parseInt( searchParams.get( 'range' ), 10 );
  return DASHBOARD_RANGES.includes( range ) ? range : DEFAULT_RANGE;
}
