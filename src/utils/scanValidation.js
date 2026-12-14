const SUPPORTED_EXTENSIONS = ['txt', 'csv', 'md'];

export function validateSelectedFile(file) {
  if (!file) return 'Choose a file to scan.';
  const extension = file.name.split('.').pop()?.toLowerCase();
  if (!SUPPORTED_EXTENSIONS.includes(extension)) {
    return 'Only .txt, .csv, and .md files are supported.';
  }
  if (file.size > 2 * 1024 * 1024) {
    return 'The selected file exceeds the 2 MB limit.';
  }
  return '';
}

export function getFileExtension(fileName) {
  return fileName.split('.').pop()?.toLowerCase() || '';
}
