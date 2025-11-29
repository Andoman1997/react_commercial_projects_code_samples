/**
 * withDragAndDrop - Adding Drag-and-Drop to Components
 * 
 * Demonstrates how to add drag-and-drop functionality to any component
 * using the higher-order component pattern.
 */

import { FC } from 'react';
import { withDragAndDrop, WithDragAndDropProps } from './withDragAndDrop';
import { DropAreaProps } from '../components/DropArea/DropArea';
import { DropAreaWithPreviewImgProps } from '../components/DropArea/DropAreaWithPreviewImg';

interface MyComponentProps {
  title: string;
  onFilesUploaded: (files: File[]) => void;
}

// Original component without drag-and-drop
const MyComponent: FC<MyComponentProps & WithDragAndDropProps> = ({
  title,
  onFilesUploaded,
  isDragActive,
  UploadAreaComponent,
  triggerFileInputClick,
}) => {
  const handleDrop = (files: File[]) => {
    onFilesUploaded(files);
  };

  return (
    <div>
      <h2>{title}</h2>
      <UploadAreaComponent
        isDragActive={isDragActive}
        onClick={triggerFileInputClick}
        files={[]}
      />
    </div>
  );
};

// Enhanced component with drag-and-drop
const MyComponentWithDragDrop = withDragAndDrop<MyComponentProps>({
  handleDrop: (files) => {
    console.log('Files dropped:', files);
  },
  allowedFileTypes: {
    'image/*': ['.png', '.jpg', '.jpeg'],
    'application/pdf': ['.pdf'],
  },
})(MyComponent);

// Usage
function App() {
  return (
    <MyComponentWithDragDrop
      title='Upload Documents'
      onFilesUploaded={(files) => {
        console.log('Uploaded:', files);
      }}
    />
  );
}

export default App;

