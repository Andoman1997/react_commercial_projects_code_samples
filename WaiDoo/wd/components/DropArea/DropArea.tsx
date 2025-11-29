import { FC } from 'react';

export interface DropAreaProps {
  isDragActive: boolean;
  onClick?: () => void;
  isLoading?: boolean;
  uploadError?: string;
  files?: File[];
}

export const DropArea: FC<DropAreaProps> = ({ isDragActive, onClick, isLoading, uploadError, files }) => {
  return (
    <form
      onClick={onClick}
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        textAlign: 'center',
        backgroundColor: 'rgba(241, 241, 246, 0.4)',
        borderRadius: '16px',
        width: '100%',
        padding: '38px',
        backgroundImage: `url("data:image/svg+xml,%3csvg width='100%' height='100%' xmlns='http://www.w3.org/2000/svg'%3e%3crect width='100%' height='100%' fill='none' rx='16' ry='16' stroke='${
          uploadError ? 'red' : 'rgba(127, 128, 170, 0.2)'
        }' stroke-width='1' stroke-dasharray='30' stroke-dashoffset='0' stroke-linecap='square'/%3e%3c/svg%3e")`,
        cursor: 'pointer',
        opacity: isDragActive ? 0.4 : 1,
        height: files && files?.length > 0 ? '50px' : '100%',
        marginTop: files && files?.length > 0 ? 'auto' : '',
      }}>
      {files && files?.length > 0 ? (
        <>
          {isLoading ? (
            <div>Loading...</div>
          ) : (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '14px', fontWeight: 600, color: '#50528C' }}>Upload more files</span>
            </div>
          )}
        </>
      ) : (
        <>
          {isLoading ? (
            <div>Loading...</div>
          ) : (
            <>
              <div style={{ width: '100%', display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
                {uploadError ? '⚠️' : '📄'}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span style={{ color: uploadError ? '#DB1E36' : '#7F80AA', opacity: 0.8, fontWeight: 500 }}>
                  {uploadError ? 'File upload error' : 'Drag and drop files here'}
                </span>
                {!uploadError && <span style={{ color: '#7F80AA', opacity: 0.8, fontWeight: 500 }}>or</span>}
                <span style={{ color: '#50528C', fontWeight: 600 }}>Select files</span>
              </div>
            </>
          )}
        </>
      )}
    </form>
  );
};

