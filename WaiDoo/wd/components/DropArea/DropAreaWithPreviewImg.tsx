import { FC } from 'react';
import { DropAreaProps } from './DropArea';

export interface DropAreaWithPreviewImgProps extends DropAreaProps {
  previewUrl?: string;
}

export const DropAreaWithPreviewImg: FC<DropAreaWithPreviewImgProps> = ({ previewUrl, ...props }) => {
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {previewUrl && (
        <img
          src={previewUrl}
          alt='Preview'
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            borderRadius: '16px',
          }}
        />
      )}
      <DropArea {...props} />
    </div>
  );
};

