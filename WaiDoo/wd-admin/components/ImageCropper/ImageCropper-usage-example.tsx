/**
 * ImageCropper - Image Upload with Canvas Cropping
 * 
 * Demonstrates image upload with drag-and-drop, canvas-based cropping,
 * and dynamic API selection based on entity context.
 */

import React, { useState } from 'react';
import ImageCropper from './ImageCropper';

function ProfileImageUpload() {
  const [imageStatus, setImageStatus] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleImageAdd = async (imageId: number) => {
    // Profile image upload logic
    console.log('Uploading profile image:', imageId);
  };

  return (
    <div>
      <ImageCropper
        addImageHandler={handleImageAdd}
        isLoading={isLoading}
        isImageLoading={false}
        setImageStatus={setImageStatus}
        refetchData={() => console.log('Refetching data')}
      />
    </div>
  );
}

function EntityImageUpload() {
  const [imageStatus, setImageStatus] = useState('');
  const entityId = 123;

  const handleImageAdd = async ({ entityId, imageId }: { entityId: number; imageId: number }) => {
    // Entity image upload logic
    console.log('Uploading entity image:', { entityId, imageId });
  };

  return (
    <div>
      <ImageCropper
        entityId={entityId}
        addImageHandler={handleImageAdd}
        isLoading={false}
        isImageLoading={false}
        setImageStatus={setImageStatus}
        refetchData={() => console.log('Refetching data')}
      />
    </div>
  );
}

export { ProfileImageUpload, EntityImageUpload };

