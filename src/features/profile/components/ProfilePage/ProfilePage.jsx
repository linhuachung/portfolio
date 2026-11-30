'use client';

import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import FormWrapper from '@/shared/components/form/FormWrapper';
import BasicInfoSection from '../BasicInfoSection';
import HomepageContentSection from '../HomepageContentSection';
import PublicProfileNote from '../PublicProfileNote';
import ProfileHero from '../ProfileHero';
import ProfileReadOnlyView from '../ProfileReadOnlyView';
import { useUserForm } from '../../hooks/useUserForm';
import { StudioPage } from '@/features/admin-shell/styles/ContentStudio.styles';
import { ProfileActionBar, ProfileFormGrid, ProfileSection, ProfileStack } from '../../styles/Profile.styles';
import { useState } from 'react';

function ProfileLoading() {
  return (
    <StudioPage aria-busy="true" aria-label="Loading profile">
      <Skeleton variant="rounded" height={ 220 } />
      <Box sx={ { display: 'flex', alignItems: 'flex-end', gap: 3, px: 3.5, mt: -7 } }>
        <Skeleton variant="circular" width={ 144 } height={ 144 } />
        <Box sx={ { flex: 1 } }>
          <Skeleton width="min(320px, 70%)" height={ 44 } />
          <Skeleton width="min(240px, 50%)" />
        </Box>
      </Box>
      <ProfileFormGrid>
        <Skeleton variant="rounded" height={ 620 } />
        <ProfileStack>
          <Skeleton variant="rounded" height={ 360 } />
          <Skeleton variant="rounded" height={ 260 } />
        </ProfileStack>
      </ProfileFormGrid>
    </StudioPage>
  );
}

export default function EditProfile() {
  const [isEditMode, setIsEditMode] = useState( false );
  const {
    form,
    loading,
    control,
    watch,
    setValue,
    setError,
    clearErrors,
    isSubmitting,
    loadError,
    retry,
    originalData,
    onSubmit,
    handleCancel
  } = useUserForm();

  const isDirty = form.formState.isDirty;

  const handleCancelClick = () => {
    handleCancel();
    setIsEditMode( false );
  };

  const handleSave = async data => {
    const saved = await onSubmit( data );
    if ( saved ) {setIsEditMode( false );}
  };

  if ( loading ) {return <ProfileLoading />;}

  return (
    <StudioPage>
      <ProfileHero
        profile={ originalData || {} }
        editing={ isEditMode }
        onEdit={ () => setIsEditMode( true ) }
        editDisabled={ !!loadError }
      />

      { loadError && <Alert severity="warning" variant="outlined" action={ <Button color="inherit" size="small" onClick={ retry }>Try again</Button> }>{ loadError }</Alert> }

      { isEditMode ? (
        <FormWrapper form={ form } onSubmit={ handleSave } isLoading={ isSubmitting } plain>
          <ProfileFormGrid>
            <ProfileSection>
              <BasicInfoSection
                control={ control }
                watch={ watch }
                setValue={ setValue }
                setError={ setError }
                clearErrors={ clearErrors }
                disabled={ isSubmitting }
                isSubmitting={ isSubmitting }
              />
            </ProfileSection>

            <ProfileStack>
              <ProfileSection>
                <HomepageContentSection
                  control={ control }
                  watch={ watch }
                  setValue={ setValue }
                  setError={ setError }
                  disabled={ isSubmitting }
                />
              </ProfileSection>
              <ProfileSection>
                <PublicProfileNote />
              </ProfileSection>
            </ProfileStack>
          </ProfileFormGrid>
        </FormWrapper>
      ) : (
        <ProfileReadOnlyView profile={ originalData || {} } />
      ) }

      { isEditMode && (
        <ProfileActionBar role="status" aria-live="polite">
          <Box>
            <Chip size="small" color={ isDirty ? 'warning' : 'default' } variant="outlined" label={ isDirty ? 'Unsaved changes' : 'No changes yet' } />
            <Typography component="p" sx={ { mt: .75, color: 'text.secondary', fontSize: '.8rem' } }>A new photo or CV only replaces the old one once you save.</Typography>
          </Box>
          <Box>
            <Button type="button" variant="outlined" color="inherit" onClick={ handleCancelClick } disabled={ isSubmitting }>Cancel</Button>
            <Button type="button" variant="contained" startIcon={ <SaveOutlinedIcon /> } onClick={ form.handleSubmit( handleSave ) } disabled={ isSubmitting || !isDirty }>
              { isSubmitting ? 'Saving…' : 'Save' }
            </Button>
          </Box>
        </ProfileActionBar>
      ) }
    </StudioPage>
  );
}
