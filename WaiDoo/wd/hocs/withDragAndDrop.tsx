import { FC, useCallback } from 'react';
import Dropzone from 'react-dropzone';
import { DropArea } from '../components/DropArea';
import { DropAreaProps } from '../components/DropArea/DropArea';
import { DropAreaWithPreviewImg, DropAreaWithPreviewImgProps } from '../components/DropArea/DropAreaWithPreviewImg';

export type WithDragAndDropProps = {
  UploadAreaComponent: React.ComponentType<DropAreaProps>;
  UploadAreaComponentWithPreview: React.ComponentType<DropAreaWithPreviewImgProps>;
  triggerFileInputClick: () => void;
  isDragActive: boolean;
};

type WithDragAndDrop = {
  handleDrop?: (files: File[]) => void;
  allowedFileTypes?: { [key: string]: string[] };
};

/**
 * Higher-order component that adds drag-and-drop file upload functionality
 * to any component. Uses render props pattern to inject upload-related props.
 */
export const withDragAndDrop = <T,>({ handleDrop, allowedFileTypes }: WithDragAndDrop) => {
  return (Component: FC<T & WithDragAndDropProps>) =>
    (props: T) => {
      return (
        <Dropzone onDrop={handleDrop} accept={allowedFileTypes}>
          {({ getRootProps, getInputProps, isDragActive }) => {
            const triggerFileInputClick = useCallback(() => {
              getRootProps().ref?.current?.click();
            }, [getRootProps]);

            return (
              <div {...getRootProps()} style={{ width: '100%', height: '100%' }}>
                <div
                  style={{ width: '100%', height: '100%' }}
                  onClick={event => event.stopPropagation()}>
                  <Component
                    {...props}
                    isDragActive={isDragActive}
                    UploadAreaComponent={DropArea}
                    UploadAreaComponentWithPreview={DropAreaWithPreviewImg}
                    triggerFileInputClick={triggerFileInputClick}
                  />
                  <input {...getInputProps()} />
                </div>
              </div>
            );
          }}
        </Dropzone>
      );
    };
};

