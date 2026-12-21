import published from './cloudinary.json'

// Shared by Vite's HTML preload and the React images. Both must select the
// same candidate, or Chrome will download the portrait twice.
export const cloudinaryBase = 'https://res.cloudinary.com/dwhyfscoc/'
export const portraitSizes = '(max-width: 599px) 90vw, (max-width: 1023px) min(39vw, 370px), (max-width: 1279px) 270px, 380px'

function candidates(file: 'heroivory.jpeg' | 'herogrey.jpeg') {
  return [320, 400, 480, 600, 720, 800].map(width =>
    `${cloudinaryBase}${published[file].replace('w_800/', `w_${width}/`)} ${width}w`
  ).join(', ')
}

export const portraitSrcSet = {
  dark: candidates('heroivory.jpeg'),
  light: candidates('herogrey.jpeg'),
}
