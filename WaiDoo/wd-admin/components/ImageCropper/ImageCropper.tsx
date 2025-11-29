import { ChangeEvent, FC, useState } from 'react';
import { useModal } from '../../hooks/useModal';
import CropperModal from './CropperModal';

interface IImageCropper {
  entityId?: number;
  relatedEntityId?: number;
  addImageHandler: any;
  imageUrl?: string;
  isLoading: boolean;
  isImageLoading: boolean;
  refetchData?: () => void;
  setImageStatus: (status: string) => void;
}

/**
 * Image cropper component with drag-and-drop support and canvas-based image manipulation.
 * Handles file validation, preview, and cropping functionality.
 */
const ImageCropper: FC<IImageCropper> = ({
  entityId,
  relatedEntityId,
  addImageHandler,
  imageUrl,
  isLoading,
  isImageLoading,
  refetchData,
  setImageStatus,
}) => {
  const [sourceFile, setSourceFile] = useState<File>();
  const { isOpen, openModal, closeModal } = useModal();
  const [error, setError] = useState(false);

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const newFile = files[0];
      const fileSizeInMB = newFile.size / (1024 * 1024);
      const isValidSize = fileSizeInMB < 5;

      if (isValidSize) {
        setSourceFile(newFile);
      } else {
        setError(true);
      }

      openModal();
    }
  };

  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: { preventDefault: () => void; stopPropagation: () => void; type: string }) => {
    e.preventDefault();
    e.stopPropagation();
    if (e?.type === 'dragenter' || e?.type === 'dragover') {
      setDragActive(true);
    } else if (e?.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: any) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const droppedFile = e?.dataTransfer?.files[0];
    const fileSizeInMB = droppedFile.size / (1024 * 1024);
    const isValidSize = fileSizeInMB < 5;

    if (isValidSize) {
      setSourceFile(droppedFile);
    } else {
      setError(true);
    }
  };

  return (
    <>
      {sourceFile && (
        <CropperModal
          sourceFile={sourceFile}
          isOpen={isOpen}
          onClose={() => closeModal()}
          entityId={entityId}
          relatedEntityId={relatedEntityId}
          addImageHandler={addImageHandler}
          refetchData={refetchData}
          setImageStatus={setImageStatus}
          isImageLoading={isImageLoading}
        />
      )}

      {!imageUrl && !isLoading && !error && (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          style={{
            border: `2px dashed ${dragActive ? '#50528C' : '#EAEAEF'}`,
            borderRadius: '16px',
            padding: '24px',
            textAlign: 'center',
            cursor: 'pointer',
            backgroundColor: dragActive ? '#F1F1F6' : 'transparent',
          }}>
          <input
            type='file'
            accept='image/*'
            onChange={handleImageChange}
            style={{ display: 'none' }}
            id='image-upload-input'
          />
          <label htmlFor='image-upload-input' style={{ cursor: 'pointer' }}>
            <div>📷</div>
            <div style={{ marginTop: '12px', color: '#7F80AA' }}>Drag and drop or click to upload</div>
          </label>
        </div>
      )}

      {isLoading && <div>Loading...</div>}
      {error && (
        <div style={{ color: '#DB1E36', padding: '12px' }}>
          File size exceeds 5MB limit. Please choose a smaller file.
        </div>
      )}
    </>
  );
};

export default ImageCropper;

