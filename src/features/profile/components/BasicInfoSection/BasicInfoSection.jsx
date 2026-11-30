import ImageUpload from '@/features/uploads/components/ImageUpload';
import { InputField } from '@/shared/components/form/InputField';
import { FormSection, SectionHeading } from '@/features/admin-shell/styles/Admin.styles';

/** The account: photo (shown on the site), name and email (sign-in, replies to messages). */
export default function BasicInfoSection( { control, watch, setValue, setError, clearErrors, disabled = false } ) {
  return (
    <FormSection>
      <SectionHeading component="h2">Account</SectionHeading>

      <ImageUpload
        watch={ watch }
        control={ control }
        name="avatar"
        setValue={ setValue }
        width={ 120 }
        height={ 120 }
        setError={ setError }
        clearErrors={ clearErrors }
        disabled={ disabled }
      />

      <InputField
        control={ control }
        placeholder="Name"
        name="name"
        required={ true }
        disabled={ disabled }
      />

      <InputField
        control={ control }
        placeholder="Email"
        name="email"
        required={ true }
        disabled={ disabled }
      />
    </FormSection>
  );
}
