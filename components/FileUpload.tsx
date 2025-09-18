
import React, { useState, useCallback } from 'react';
import { UploadIcon } from './Icons';
import Spinner from './Spinner';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isLoading: boolean;
}

const ACCEPTED_FILES = ".pdf, application/pdf, application/vnd.ms-excel, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, isLoading }) => {
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = event.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  const onDragOver = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
  }, []);

  const onDrop = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setError(null);
    const file = event.dataTransfer.files?.[0];
    if (file) {
        if(ACCEPTED_FILES.includes(file.type) || file.name.endsWith('.pdf') || file.name.endsWith('.xls') || file.name.endsWith('.xlsx')) {
            onFileSelect(file);
        } else {
            setError("Invalid file type. Please upload a PDF or Excel file.");
        }
    }
  }, [onFileSelect]);


  return (
    <div className="flex items-center justify-center h-full bg-gray-50 p-4">
      <div className="w-full max-w-lg text-center">
        {isLoading ? (
            <div className="flex flex-col items-center">
                <Spinner />
                <p className="mt-4 text-lg text-gray-600 animate-pulse">Processing your document...</p>
            </div>
        ) : (
            <>
              <label 
                htmlFor="file-upload"
                onDragOver={onDragOver}
                onDrop={onDrop}
                className="relative block w-full p-12 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 transition-colors bg-white"
              >
                <div className="flex flex-col items-center">
                  <UploadIcon className="w-16 h-16 text-gray-400" />
                  <p className="mt-4 text-lg font-semibold text-gray-700">Drag & drop your document here</p>
                  <p className="mt-1 text-sm text-gray-500">or click to browse</p>
                  <p className="mt-4 text-xs text-gray-400">Supports: PDF, XLS, XLSX</p>
                </div>
                <input
                  id="file-upload"
                  type="file"
                  className="hidden"
                  accept={ACCEPTED_FILES}
                  onChange={handleFileChange}
                />
              </label>
              {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
            </>
        )}
      </div>
    </div>
  );
};

export default FileUpload;
