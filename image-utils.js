// Image Utilities for WebP Conversion and Processing

/**
 * Convert an image file to WebP format with specified quality
 * @param {File} file - The input image file
 * @param {number} quality - WebP quality (0-1), default 0.8
 * @returns {Promise<Blob>} - WebP blob
 */
async function fileToWebP(file, quality = 0.8) {
    return new Promise((resolve, reject) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();
        
        img.onload = () => {
            try {
                // Get the maximum dimension for square output
                const maxSize = Math.max(img.width, img.height);
                
                // Set canvas size to square
                canvas.width = maxSize;
                canvas.height = maxSize;
                
                // Fill with white background
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, maxSize, maxSize);
                
                // Calculate centering offset
                const offsetX = (maxSize - img.width) / 2;
                const offsetY = (maxSize - img.height) / 2;
                
                // Draw the image centered
                ctx.drawImage(img, offsetX, offsetY, img.width, img.height);
                
                // Convert to WebP
                canvas.toBlob(
                    (blob) => {
                        if (blob) {
                            resolve(blob);
                        } else {
                            reject(new Error('Failed to convert image to WebP'));
                        }
                    },
                    'image/webp',
                    quality
                );
            } catch (error) {
                reject(error);
            }
        };
        
        img.onerror = () => {
            reject(new Error('Failed to load image'));
        };
        
        // Load the image from file
        const reader = new FileReader();
        reader.onload = (e) => {
            img.src = e.target.result;
        };
        reader.onerror = () => {
            reject(new Error('Failed to read file'));
        };
        reader.readAsDataURL(file);
    });
}

/**
 * Create a WebP file with SKU as filename
 * @param {Blob} webpBlob - The WebP blob
 * @param {string} sku - The product SKU
 * @returns {File} - File object ready for upload
 */
function createWebPFile(webpBlob, sku) {
    // Clean SKU for filename (remove special characters, spaces, etc.)
    const cleanSku = sku.replace(/[^a-zA-Z0-9-_]/g, '_').toLowerCase();
    const filename = `master/${cleanSku}.webp`;
    
    return new File([webpBlob], filename, {
        type: 'image/webp',
        lastModified: Date.now()
    });
}

/**
 * Process image file: convert to WebP, make square, and prepare for upload
 * @param {File} file - Input image file
 * @param {string} sku - Product SKU for filename
 * @param {number} quality - WebP quality (0-1), default 0.8
 * @returns {Promise<{file: File, path: string}>} - Processed file and path
 */
async function processImageForUpload(file, sku, quality = 0.8) {
    try {
        // Convert to WebP
        const webpBlob = await fileToWebP(file, quality);
        
        // Create file with SKU filename
        const webpFile = createWebPFile(webpBlob, sku);
        
        // Generate path for Supabase storage
        const cleanSku = sku.replace(/[^a-zA-Z0-9-_]/g, '_').toLowerCase();
        const path = `master/${cleanSku}.webp`;
        
        return {
            file: webpFile,
            path: path
        };
    } catch (error) {
        console.error('Error processing image:', error);
        throw error;
    }
}

/**
 * Validate image file type
 * @param {File} file - File to validate
 * @returns {boolean} - True if valid image type
 */
function isValidImageType(file) {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    return validTypes.includes(file.type);
}

/**
 * Validate file size (max 10MB)
 * @param {File} file - File to validate
 * @param {number} maxSizeMB - Maximum size in MB, default 10
 * @returns {boolean} - True if file size is valid
 */
function isValidFileSize(file, maxSizeMB = 10) {
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    return file.size <= maxSizeBytes;
}

// Expose functions globally for use in other scripts
window.ImageUtils = {
    fileToWebP,
    createWebPFile,
    processImageForUpload,
    isValidImageType,
    isValidFileSize
};
