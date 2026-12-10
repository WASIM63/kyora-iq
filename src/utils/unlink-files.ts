export const unlinkFiles = async (files: Express.Multer.File[]) => {
  const fs = await import('fs/promises');
  if (files.length === 0) return;

  await Promise.all(
    files.map(async (file) => {
      const path = `${file.destination}/${file.filename}`;

      try {
        await fs.unlink(path);
      } catch (err) {
        console.error(`Error unlinking ${path}:`, err);
      }
    }),
  );
};
