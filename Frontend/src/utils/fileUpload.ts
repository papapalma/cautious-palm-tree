import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

export type UploadCategory = 'items' | 'trainees' | 'programs' | 'cms' | 'qrcodes' | 'documents';

interface UploadOptions {
  file: File | string;  // File object or base64 string
  category: UploadCategory;
  prefix?: string;  // Optional prefix for filename (e.g., 'item_123')
  onProgress?: (progress: number) => void;
}

interface UploadResult {
  success: boolean;
  filePath?: string;
  url?: string;
  error?: string;
}

/**
 * Convert File to base64 string
 */
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

/**
 * Validate image file
 */
export const validateImageFile = (file: File, maxSizeMB: number = 5): { valid: boolean; error?: string } => {
  // Check if it's an image
  if (!file.type.startsWith('image/')) {
    return { valid: false, error: 'File must be an image' };
  }

  // Check allowed types
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: 'Image must be JPG, PNG, GIF, or WebP' };
  }

  // Check file size
  const maxSize = maxSizeMB * 1024 * 1024;
  if (file.size > maxSize) {
    return { valid: false, error: `Image must be less than ${maxSizeMB}MB` };
  }

  return { valid: true };
};

/**
 * Validate document file
 */
export const validateDocumentFile = (file: File, maxSizeMB: number = 10): { valid: boolean; error?: string } => {
  // Check allowed types
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ];

  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: 'File must be PDF, Word, or Excel document' };
  }

  // Check file size
  const maxSize = maxSizeMB * 1024 * 1024;
  if (file.size > maxSize) {
    return { valid: false, error: `Document must be less than ${maxSizeMB}MB` };
  }

  return { valid: true };
};

/**
 * Upload file to server
 */
export const uploadFile = async (options: UploadOptions): Promise<UploadResult> => {
  try {
    const { file, category, prefix, onProgress } = options;

    // Convert File to base64 if needed
    let fileData: string;
    let filename: string;

    if (file instanceof File) {
      // Validate file based on category
      if (category === 'documents') {
        const validation = validateDocumentFile(file);
        if (!validation.valid) {
          return { success: false, error: validation.error };
        }
      } else {
        const validation = validateImageFile(file);
        if (!validation.valid) {
          return { success: false, error: validation.error };
        }
      }

      fileData = await fileToBase64(file);
      filename = file.name;
    } else {
      fileData = file;
      filename = 'file';  // Default filename for base64 strings
    }

    // Upload to server
    const response = await axios.post(
      `${API_BASE_URL}/upload`,
      {
        file: fileData,
        category,
        filename,
        prefix
      },
      {
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            onProgress(progress);
          }
        }
      }
    );

    return {
      success: true,
      filePath: response.data.filePath,
      url: response.data.url
    };
  } catch (error: any) {
    console.error('Upload error:', error);
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Upload failed'
    };
  }
};

/**
 * Get full URL for a file path
 */
export const getFileUrl = (filePath: string): string => {
  if (!filePath) return '';
  
  // If already a full URL, return as is
  if (filePath.startsWith('http')) {
    return filePath;
  }
  
  const baseUrl = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://localhost:3001';
  return `${baseUrl}${filePath}`;
};

/**
 * Upload item photo
 */
export const uploadItemPhoto = async (file: File, itemId?: number, onProgress?: (progress: number) => void) => {
  return uploadFile({
    file,
    category: 'items',
    prefix: itemId ? `item_${itemId}` : undefined,
    onProgress
  });
};

/**
 * Upload trainee photo
 */
export const uploadTraineePhoto = async (file: File, traineeId?: number, onProgress?: (progress: number) => void) => {
  return uploadFile({
    file,
    category: 'trainees',
    prefix: traineeId ? `trainee_${traineeId}` : undefined,
    onProgress
  });
};

/**
 * Upload program image
 */
export const uploadProgramImage = async (file: File, programId?: number, onProgress?: (progress: number) => void) => {
  return uploadFile({
    file,
    category: 'programs',
    prefix: programId ? `program_${programId}` : undefined,
    onProgress
  });
};

/**
 * Upload CMS image
 */
export const uploadCMSImage = async (file: File, imageName?: string, onProgress?: (progress: number) => void) => {
  return uploadFile({
    file,
    category: 'cms',
    prefix: imageName,
    onProgress
  });
};

/**
 * Upload QR code image
 */
export const uploadQRCode = async (base64Data: string, type: 'item' | 'trainee', id: number) => {
  return uploadFile({
    file: base64Data,
    category: 'qrcodes',
    prefix: `qr_${type}_${id}`
  });
};
