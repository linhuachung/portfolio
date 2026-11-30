'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { getDashboardData } from '../../api/dashboard-api';

// Real traffic is a few visits a day, so a refresh every five minutes is plenty,
// and none at all while the tab is in the background.
const AUTO_REFRESH_INTERVAL = 5 * 60 * 1000;

export function useDashboard( initialRange = 30 ) {
  const [loading, setLoading] = useState( true );
  const [refreshing, setRefreshing] = useState( false );
  const [rangeDays, setRangeDays] = useState( initialRange );
  const [dashboardData, setDashboardData] = useState( null );
  const [error, setError] = useState( '' );
  const requestSequenceRef = useRef( 0 );

  const fetchDashboardData = useCallback( async ( showLoading = true ) => {
    const requestSequence = ++requestSequenceRef.current;
    if ( showLoading ) {setLoading( true );} else {setRefreshing( true );}
    const result = await getDashboardData( rangeDays );
    if ( requestSequence !== requestSequenceRef.current ) {return;}

    if ( result.success && result.data ) {
      setDashboardData( result.data );
      setError( '' );
    } else {
      setError( result.message || 'The overview could not load.' );
    }
    setLoading( false );
    setRefreshing( false );
  }, [rangeDays] );

  useEffect( () => {
    fetchDashboardData( true );
    const timer = setInterval( () => {
      if ( document.visibilityState === 'visible' ) {fetchDashboardData( false );}
    }, AUTO_REFRESH_INTERVAL );
    return () => clearInterval( timer );
  }, [fetchDashboardData] );

  return {
    loading,
    refreshing,
    rangeDays,
    dashboardData,
    error,
    handleRefresh: () => fetchDashboardData( false ),
    handleRangeChange: setRangeDays
  };
}
