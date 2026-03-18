# File Upload System

Backend file storage system for the BMDC application.

## Folder Structure Created

```
Backend/
└── public/
    └── uploads/
        ├── images/
        │   ├── items/          # Item equipment photos
        │   ├── trainees/       # Trainee profile photos
        │   ├── programs/       # Program/course images
        │   ├── cms/            # Website CMS images
        │   └── qrcodes/        # Generated QR codes
        ├── documents/          # Document files
        └── temp/               # Temporary files
```

## Features

✅ Organized folder structure by file type and category
✅ File type validation (images, documents)
✅ File size limits (5MB images, 10MB documents)
✅ Automatic filename sanitization
✅ Unique filename generation (timestamp + hash)
✅ Base64 and Buffer support
✅ CORS headers for file access
✅ Static file serving via Next.js

## API Endpoint

### POST `/api/upload`

Upload a file to the server.

**Request Body:**
```json
{
  "file": "base64_encoded_file_or_buffer",
  "category": "items",
  "filename": "photo.jpg",
  "prefix": "item_123"  // optional
}
```

**Categories:**
- `items` - Item/equipment photos
- `trainees` - Trainee profile photos
- `programs` - Program images
- `cms` - Website CMS images
- `qrcodes` - Generated QR codes
- `documents` - Document files

**Response:**
```json
{
  "success": true,
  "filePath": "/uploads/images/items/item_123_photo_1708704000000_a1b2c3d4.jpg",
  "url": "http://localhost:3001/uploads/images/items/item_123_photo_1708704000000_a1b2c3d4.jpg"
}
```

## Usage Examples

### Backend (TypeScript)

```typescript
import { uploadFile, deleteFile } from '@/utils/fileUpload';

// Upload file
const result = await uploadFile(
  fileBuffer,        // Buffer or base64 string
  'items',           // category
  'photo.jpg',       // original filename
  'item_123'         // optional prefix
);

if (result.success) {
  console.log('File path:', result.filePath);  // Save this to database
  console.log('File URL:', result.url);
}

// Delete file
const deleted = await deleteFile('/uploads/images/items/photo.jpg');
```

### Frontend (React/TypeScript)

```typescript
import axios from 'axios';

// Convert file to base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

// Upload file
const handleUpload = async (file: File) => {
  const base64 = await fileToBase64(file);
  
  const response = await axios.post('http://localhost:3001/api/upload', {
    file: base64,
    category: 'items',
    filename: file.name,
    prefix: `item_${itemId}`
  });
  
  const { filePath, url } = response.data;
  
  // Save filePath to database
  await saveItemPhoto(itemId, filePath);
};
```

### Frontend (Image Upload Component)

```tsx
const ImageUpload = ({ onUpload }: { onUpload: (path: string) => void }) => {
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }
    
    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }
    
    // Convert to base64
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const response = await axios.post('/api/upload', {
          file: reader.result,
          category: 'items',
          filename: file.name
        });
        
        onUpload(response.data.filePath);
      } catch (error) {
        console.error('Upload failed:', error);
      }
    };
    reader.readAsDataURL(file);
  };
  
  return (
    <input 
      type="file" 
      accept="image/*" 
      onChange={handleFileChange} 
    />
  );
};
```

## Database Storage

Only store the **file path** in the database, not the file itself:

```sql
-- Items table
CREATE TABLE items (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255),
  photo_path VARCHAR(500),  -- Store: /uploads/images/items/item_123_photo.jpg
  -- other fields...
);

-- Trainees table
CREATE TABLE trainees (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255),
  photo_path VARCHAR(500),  -- Store: /uploads/images/trainees/trainee_456_photo.jpg
  qr_code_path VARCHAR(500), -- Store: /uploads/images/qrcodes/qr_trainee_456.png
  -- other fields...
);
```

## File Access

Files are served statically from the `/uploads/` path:

- **Local:** `http://localhost:3001/uploads/images/items/photo.jpg`
- **Production:** `https://your-domain.com/uploads/images/items/photo.jpg`

## File Validation

### Allowed Image Types
- `.jpg`, `.jpeg`, `.png`, `.gif`, `.webp`

### Allowed Document Types
- `.pdf`, `.doc`, `.docx`, `.xls`, `.xlsx`

### Size Limits
- **Images:** 5MB maximum
- **Documents:** 10MB maximum

## Maintenance

### Clean Temp Files

```typescript
import { cleanTempFiles } from '@/utils/fileUpload';

// Clean files older than 24 hours (default)
const deletedCount = await cleanTempFiles();

// Clean files older than 1 hour
const deletedCount = await cleanTempFiles(1);
```

### Scheduled Cleanup (Cron Job)

Add to your server startup or use a cron job:

```typescript
// Clean temp files every hour
setInterval(async () => {
  const deleted = await cleanTempFiles(24);
  console.log(`Cleaned ${deleted} temporary files`);
}, 60 * 60 * 1000);
```

## Security

1. **File Type Validation:** Only allowed extensions are accepted
2. **Filename Sanitization:** Special characters are removed
3. **Size Limits:** Files exceeding limits are rejected
4. **Unique Names:** Prevents filename collisions
5. **CORS Protection:** Only configured origins can access files

## Configuration

Update `.env` file:

```env
# Backend base URL for file URLs
BACKEND_URL=http://localhost:3001

# Frontend URL for CORS
FRONTEND_URL=http://localhost:3000
```

## Restart Backend

After creating this structure, restart the backend server to apply configuration changes:

```bash
cd Backend
npm run dev
```

## Next Steps

1. ✅ Folder structure created
2. ✅ File upload utility created
3. ✅ Upload API endpoint created
4. ✅ Next.js config updated
5. ⬜ Update services to use file upload
6. ⬜ Add file uploads to frontend forms
7. ⬜ Update database schema to include file path columns
8. ⬜ Implement file deletion when records are deleted
