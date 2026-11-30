import axiosInstance from '@/shared/api/http-client';
import { ADMIN_ENDPOINT } from '@/shared/api/endpoints';
import STATUS_CODES from '@/shared/constants/status';

/** Overview data for the last `rangeDays` days. Errors come back as `{ success: false, message }`. */
export const getDashboardData = async ( rangeDays = 30 ) => {
  try {
    const response = await axiosInstance.get( `${ADMIN_ENDPOINT.DASHBOARD}?range=${rangeDays}` );
    if ( response?.status === STATUS_CODES.SUCCESS && response.data ) {
      return { success: true, data: response.data, message: response.message || '' };
    }
    return { success: false, data: null, message: response?.message || 'The overview could not load.' };
  } catch ( error ) {
    return {
      success: false,
      data: null,
      message: error.response?.data?.message || error.message || 'The overview could not load.'
    };
  }
};
