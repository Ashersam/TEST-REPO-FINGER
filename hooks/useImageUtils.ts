// import fs from 'fs';
// import path from 'path';

// export const convertToBase64 = (imagePath) => {
//   const imageBuffer = fs.readFileSync(path.resolve(imagePath));
//   return `data:image/jpeg;base64,${imageBuffer.toString('base64')}`;
// };

// export const convert2ToBase64 = async (imagePath) => {
//   const response = await fetch(imagePath);
//   const arrayBuffer = await response.arrayBuffer();
//   const base64Image = `data:image/jpeg;base64,${Buffer.from(arrayBuffer).toString('base64')}`;
//   return base64Image;
// };

// export const convertBlobToBase64 = (blob) => {
//   return new Promise((resolve, reject) => {
//     const reader = new FileReader();
//     reader.onloadend = () => resolve(reader.result);
//     reader.onerror = (error) => reject(error);
//     reader.readAsDataURL(blob);
//   });
// };
