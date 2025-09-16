'use client';

import { useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';

interface FileUploadProps {
  bucket: string;
  path?: string;
  accept?: string;
  maxSize?: number; // in bytes
  onUploadComplete?: (url: string, fileName: string) => void;
  onError?: (error: string) => void;
  multiple?: boolean;
}

interface UploadedFile {
  name: string;
  url: string;
  size: number;
  type: string;
}

export function FileUpload({
  bucket,
  path = '',
  accept = '*/*',
  maxSize = 5 * 1024 * 1024, // 5MB default
  onUploadComplete,
  onError,
  multiple = false
}: FileUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const { user } = useAuth();
  const supabase = createClient();

  const validateFile = (file: File): string | null => {
    if (file.size > maxSize) {
      return `File ${file.name} is too large. Maximum size is ${Math.round(maxSize / 1024 / 1024)}MB.`;
    }

    const allowedTypes = accept.split(',').map(type => type.trim());
    if (accept !== '*/*' && !allowedTypes.some(type => {
      if (type.startsWith('.')) {
        return file.name.toLowerCase().endsWith(type.toLowerCase());
      }
      return file.type.match(type.replace('*', '.*'));
    })) {
      return `File ${file.name} is not an allowed file type.`;
    }

    return null;
  };

  const uploadFile = async (file: File): Promise<UploadedFile | null> => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    const validationError = validateFile(file);
    if (validationError) {
      throw new Error(validationError);
    }

    const fileExt = file.name.split('.').pop();
    const fileName = `${user.id}/${path}/${Date.now()}.${fileExt}`.replace(/\/+/g, '/');

    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      throw error;
    }

    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);

    return {
      name: file.name,
      url: publicUrl,
      size: file.size,
      type: file.type
    };
  };

  const handleFiles = useCallback(async (files: FileList) => {
    if (!files.length) return;

    setUploading(true);
    const filesToUpload = Array.from(files);

    try {
      const uploadPromises = filesToUpload.map(file => uploadFile(file));
      const results = await Promise.allSettled(uploadPromises);

      const successful: UploadedFile[] = [];
      const errors: string[] = [];

      results.forEach((result, index) => {
        if (result.status === 'fulfilled' && result.value) {
          successful.push(result.value);
          onUploadComplete?.(result.value.url, result.value.name);
        } else if (result.status === 'rejected') {
          errors.push(result.reason.message || `Failed to upload ${filesToUpload[index].name}`);
        }
      });

      if (successful.length > 0) {
        setUploadedFiles(prev => [...prev, ...successful]);
      }

      if (errors.length > 0) {
        onError?.(errors.join('\n'));
      }
    } catch (error) {
      onError?.(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  }, [uploadFile, onUploadComplete, onError]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  }, [handleFiles]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className='space-y-4'>
      <Card
        className={`border-2 border-dashed transition-colors ${
          dragActive 
            ? 'border-blue-400 bg-blue-50' 
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <CardContent className='p-6 text-center'>
          <div className='space-y-4'>
            <div className='text-4xl text-gray-400'>📁</div>
            <div>
              <p className='text-lg font-medium text-gray-700'>
                Drag and drop files here, or click to select
              </p>
              <p className='text-sm text-gray-500 mt-1'>
                Maximum file size: {Math.round(maxSize / 1024 / 1024)}MB
              </p>
              {accept !== '*/*' && (
                <p className='text-sm text-gray-500'>
                  Accepted types: {accept}
                </p>
              )}
            </div>
            <div>
              <input
                type='file'
                accept={accept}
                multiple={multiple}
                onChange={handleFileSelect}
                className='hidden'
                id='file-upload'
                disabled={uploading}
              />
              <label htmlFor='file-upload'>
                <Button
                  variant='outline'
                  disabled={uploading}
                  className='cursor-pointer'
                  asChild
                >
                  <span>
                    {uploading ? 'Uploading...' : 'Select Files'}
                  </span>
                </Button>
              </label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Uploaded Files List */}
      {uploadedFiles.length > 0 && (
        <Card>
          <CardContent className='p-4'>
            <h3 className='font-medium mb-3'>Uploaded Files</h3>
            <div className='space-y-2'>
              {uploadedFiles.map((file, index) => (
                <div
                  key={index}
                  className='flex items-center justify-between p-2 bg-gray-50 rounded'
                >
                  <div className='flex-1'>
                    <p className='text-sm font-medium text-gray-900'>
                      {file.name}
                    </p>
                    <p className='text-xs text-gray-500'>
                      {formatFileSize(file.size)} • {file.type}
                    </p>
                  </div>
                  <div className='flex items-center space-x-2'>
                    <a
                      href={file.url}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='text-blue-600 hover:text-blue-800 text-sm'
                    >
                      View
                    </a>
                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={() => removeFile(index)}
                      className='text-red-600 hover:text-red-800'
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
