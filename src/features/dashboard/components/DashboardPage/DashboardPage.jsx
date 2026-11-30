'use client';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import KeyNumbers from '../KeyNumbers';
import OverviewHeader from '../OverviewHeader';
import OverviewLoading from '../OverviewLoading';
import RecentVisitors from '../RecentVisitors';
import SourceList from '../SourceList';
import TodoList from '../TodoList';
import VisitTrend from '../VisitTrend';
import { OverviewPage, TwoColumns } from '../../styles/Overview.styles';
import { useDashboard } from '../../hooks/useDashboard';

export default function Dashboard() {
  const { loading, refreshing, rangeDays, dashboardData, error, handleRefresh, handleRangeChange } = useDashboard();

  if ( loading ) {return <OverviewLoading />;}
  if ( !dashboardData ) {return (
    <OverviewPage>
      <Alert
        severity="error"
        variant="outlined"
        action={ <Button color="inherit" size="small" onClick={ handleRefresh }>Try again</Button> }
      >
        { error || 'The overview could not load. Try again.' }
      </Alert>
    </OverviewPage>
  );}

  const { meta = {}, todos = [], numbers = {}, daily = [], sources = [], recent = [] } = dashboardData;

  return (
    <OverviewPage>
      <OverviewHeader
        data={ dashboardData }
        rangeDays={ rangeDays }
        onRangeChange={ handleRangeChange }
        onRefresh={ handleRefresh }
        refreshing={ refreshing }
      />

      { error && <Alert severity="error" variant="outlined">{ error }</Alert> }
      { meta.databaseAvailable === false && (
        <Alert severity="warning" variant="outlined">The database did not answer, so messages and visits are missing. Content checks still work.</Alert>
      ) }

      <TodoList todos={ todos } />
      <KeyNumbers numbers={ numbers } />
      <TwoColumns>
        <VisitTrend daily={ daily } />
        <SourceList sources={ sources } />
      </TwoColumns>
      <RecentVisitors visits={ recent } excludedVisits={ meta.excludedVisits } />
    </OverviewPage>
  );
}
