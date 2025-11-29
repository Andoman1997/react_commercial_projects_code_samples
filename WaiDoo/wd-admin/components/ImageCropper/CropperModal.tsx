import { FC, useRef, useState } from 'react';
import { Modal, Slider } from '@mui/material';
import AvatarEditor from 'react-avatar-editor';

interface ICropperModal {
  sourceFile: File;
  isOpen: boolean;
  onClose: () => void;
  relatedEntityId?: number;
  entityId?: number;
  addImageHandler: any;
  refetchData?: any;
  setImageStatus: (status: string) => void;
  isImageLoading?: boolean;
}

/**
 * Modal component for image cropping with canvas manipulation.
 * Converts canvas data to blob, creates File object, and uploads via FormData.
 * Handles dynamic API selection based on entity context.
 */
const CropperModal: FC<ICropperModal> = ({
  sourceFile,
  isOpen,
  onClose,
  entityId,
  relatedEntityId,
  addImageHandler,
  refetchData,
  setImageStatus,
  isImageLoading,
}) => {
  const [scaleValue, setScaleValue] = useState(10);
  const editorRef = useRef<AvatarEditor | null>(null);

  /**
   * Determines which API mutation to call based on entity context.
   * Supports profile, entity, and related entity image uploads.
   */
  const getEntityImageHandler = (entityId?: number, relatedEntityId?: number, imageId?: number) => {
    const isProfileImageApi = !entityId && !relatedEntityId && addImageHandler(imageId);
    const isEntityImageApi = entityId && addImageHandler({ entityId, imageId });
    const isRelatedEntityImageApi = relatedEntityId && addImageHandler({ relatedEntityId, imageId });

    return isProfileImageApi || isEntityImageApi || isRelatedEntityImageApi;
  };

  /**
   * Handles image save process:
   * 1. Gets cropped image data from canvas
   * 2. Converts data URL to blob
   * 3. Creates File object from blob
   * 4. Uploads via FormData
   * 5. Calls appropriate entity handler based on context
   */
  const handleSave = async () => {
    if (editorRef.current) {
      // Get cropped image as data URL from canvas
      const dataUrl = editorRef.current.getImage().toDataURL();
      
      // Convert data URL to blob
      const response = await fetch(dataUrl);
      const blob = await response.blob();

      // Create File object from blob with original filename
      const croppedFile = new File([blob], sourceFile?.name, { type: blob.type });

      // Prepare FormData for upload
      const formData = new FormData();
      formData.append('file', croppedFile);

      // Upload image and handle response
      // Note: sendImage mutation would be injected here
      // For this example, we'll use a placeholder
      try {
        // const uploadResult = await sendImage(formData).unwrap();
        // const imageId = uploadResult.id;
        
        // Call appropriate handler based on entity context
        // getEntityImageHandler(entityId, relatedEntityId, imageId)
        //   .unwrap()
        //   .then((result: any) => {
        //     if (result) {
        //       refetchData?.();
        //       onClose();
        //       setImageStatus('success');
        //     }
        //   });
        
        // Placeholder for demonstration
        console.log('Image would be uploaded here');
      } catch (error) {
        console.error('Upload failed:', error);
      }
    }
  };

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <div
        style={{
          backgroundColor: '#fff',
          width: '400px',
          padding: '40px',
          borderRadius: '40px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}>
        <h2 style={{ marginBottom: '36px', textAlign: 'center' }}>Crop Image</h2>

        <AvatarEditor
          ref={editorRef}
          image={sourceFile}
          width={270}
          height={270}
          borderRadius={190}
          scale={scaleValue / 10}
          rotate={0}
        />

        <Slider
          min={10}
          max={50}
          value={scaleValue}
          onChange={(e: any) => setScaleValue(e.target.value)}
          sx={{
            margin: '20px 0',
            width: '80%',
            color: '#50528C',
          }}
        />

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
            <button
              onClick={() => {
                const input = document.querySelector('.fileInput') as HTMLElement;
                input?.click();
              }}
              style={{
                padding: '8px 16px',
                border: '1px solid #4FC25A',
                borderRadius: '8px',
                backgroundColor: 'transparent',
                cursor: 'pointer',
              }}>
              Replace
            </button>

            <button
              onClick={() => setImageStatus('')}
              style={{
                padding: '8px 16px',
                backgroundColor: '#DB1E36',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
              }}>
              Delete
            </button>
          </div>

          <button
            onClick={handleSave}
            disabled={isImageLoading}
            style={{
              width: '200px',
              padding: '12px 24px',
              backgroundColor: '#FD6E08',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              opacity: isImageLoading ? 0.6 : 1,
            }}>
            {isImageLoading ? 'Uploading...' : 'Upload Image'}
          </button>

          <button
            onClick={() => {
              onClose();
              setImageStatus('');
            }}
            style={{
              marginTop: '20px',
              padding: '8px 16px',
              backgroundColor: 'transparent',
              border: 'none',
              color: '#50528C',
              cursor: 'pointer',
              fontWeight: 600,
            }}>
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default CropperModal;

