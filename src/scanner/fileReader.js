export async function readSelectedFile(file) {
  const allowedMimeTypes = ['text/plain', 'text/csv', 'text/markdown'];
  if (!file) throw new Error('Choose a file');
  if (!/\.(txt|csv|md)$/i.test(file.name)) {
    throw new Error('Only .txt, .csv and .md files are supported');
  }
  if (file.size > 2 * 1024 * 1024) {
    throw new Error('File exceeds the 2 MB limit');
  }
  if (file.type && !allowedMimeTypes.includes(file.type)) {
    throw new Error('Unsupported file type');
  }
  return file.text();
}
